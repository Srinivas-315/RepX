import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { webpush } from "@/lib/web-push";

// Vercel cron or external triggers can call this securely (e.g. via Authorization header check if needed)
export async function GET(req: Request) {
  try {
    // In a real app, verify a secret token to prevent unauthorized calls
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the current UTC time
    const now = new Date();
    
    // We want to find users whose reminder time matches the current time in THEIR timezone.
    // However, it's easier to find all users with notifications enabled and process in JS,
    // or calculate the target times.
    // For this simple implementation, we'll fetch users with notificationsEnabled=true
    // and check their local time.
    const users = await prisma.user.findMany({
      where: {
        notificationsEnabled: true,
        reminderTime: { not: null },
      },
      include: {
        pushSubscriptions: true,
      }
    });

    let sentCount = 0;
    
    for (const user of users) {
      if (!user.reminderTime || user.pushSubscriptions.length === 0) continue;

      // Calculate current hour and minute in user's timezone
      // If no timezone is set, fallback to UTC
      const timeZone = user.timezone || "UTC";
      
      try {
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        });
        
        // Example output: "14:30"
        const localTimeStr = formatter.format(now);
        
        // Convert to array of ["14", "30"]
        const [localHour, localMinute] = localTimeStr.split(':');
        const [targetHour, targetMinute] = user.reminderTime.split(':');

        // Allow a small window (e.g. matching exactly)
        // Cron should run every minute or 5 minutes
        if (localHour === targetHour && localMinute === targetMinute) {
          const payload = JSON.stringify({
            title: "Time to Train!",
            body: "It's your scheduled workout time. Let's get after it!",
            url: "/dashboard"
          });

          for (const sub of user.pushSubscriptions) {
            try {
              await webpush.sendNotification(
                {
                  endpoint: sub.endpoint,
                  keys: {
                    p256dh: sub.p256dh,
                    auth: sub.auth
                  }
                },
                payload
              );
              sentCount++;
            } catch (err: unknown) {
              // If subscription is gone, delete it
              const statusCode = (err as { statusCode?: number }).statusCode;
              if (statusCode === 410 || statusCode === 404) {
                await prisma.pushSubscription.delete({
                  where: { id: sub.id }
                });
              } else {
                console.error(`Failed to send push to subscription ${sub.id}`, err);
              }
            }
          }
        }
      } catch (tzErr) {
        console.error(`Timezone error for user ${user.id}:`, tzErr);
      }
    }

    return NextResponse.json({ success: true, sent: sentCount });
  } catch (error) {
    console.error("Cron reminders error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
