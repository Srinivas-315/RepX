import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { WeeklySchedule } from "@/components/workout/WeeklySchedule";
import { getDayOfWeek } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import Link from "next/link";

import { getInProgressSession } from "@/actions/workout.actions";

export default async function SchedulePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const activeProgram = await prisma.workoutProgram.findFirst({
    where: { userId: session.user.id, isActive: true },
    include: {
      days: {
        orderBy: { dayOfWeek: "asc" },
        include: {
          exercises: {
            orderBy: { sortOrder: "asc" },
            include: { exercise: true },
          }
        }
      }
    }
  });

  const inProgressData = await getInProgressSession();
  const hasInProgress = !!inProgressData?.session;
  const inProgressSessionId = inProgressData?.session?.id;

  const currentDayOfWeek = getDayOfWeek();

  return (
    <div style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <PageHeader 
        title="My Schedule" 
        subtitle={activeProgram ? `Currently active: ${activeProgram.name}` : "No active program selected"}
        action={
          <Link href="/programs" passHref>
            <Button variant="secondary" size="sm">Manage</Button>
          </Link>
        }
      />

      {activeProgram ? (
        <WeeklySchedule 
          days={activeProgram.days} 
          mode="view" 
          currentDayOfWeek={currentDayOfWeek} 
          hasInProgress={hasInProgress}
          inProgressSessionId={inProgressSessionId}
        />
      ) : (
        <EmptyState
          icon="calendar"
          title="No Active Program"
          description="You need an active program to view your schedule."
          action={
            <Link href="/programs">
              <Button variant="primary">View Programs</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
