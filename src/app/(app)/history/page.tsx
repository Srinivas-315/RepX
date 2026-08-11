import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { HistoryList } from "@/components/workout/HistoryList";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const workouts = await prisma.workoutSession.findMany({
    where: {
      userId: session.user.id,
      status: "completed",
    },
    orderBy: {
      completedAt: "desc",
    },
    include: {
      programDay: true,
      exerciseLogs: {
        include: {
          exercise: true,
          sets: {
            orderBy: { setNumber: "asc" },
          },
        },
        orderBy: {
          id: "asc", 
        }
      },
    },
  });

  return (
    <div style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <PageHeader 
        title="Workout History" 
        subtitle="Review your completed training sessions."
      />

      {workouts.length === 0 ? (
        <EmptyState
          icon="activity"
          title="No Workouts Yet"
          description="You haven't completed any workouts yet. Go hit the iron!"
          action={
            <Link href="/dashboard">
              <Button variant="primary">Go to Dashboard</Button>
            </Link>
          }
        />
      ) : (
        <HistoryList workouts={workouts} />
      )}
    </div>
  );
}
