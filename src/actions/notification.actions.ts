"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function subscribePush(sub: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  await prisma.pushSubscription.upsert({
    where: {
      userId_endpoint: {
        userId: session.user.id,
        endpoint: sub.endpoint,
      }
    },
    update: {
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
    },
    create: {
      userId: session.user.id,
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
    }
  });

  return { success: true };
}

export async function unsubscribePush(endpoint: string) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  await prisma.pushSubscription.deleteMany({
    where: {
      userId: session.user.id,
      endpoint,
    },
  });

  return { success: true };
}
