import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { WorkoutTracker } from "@/components/workout/WorkoutTracker";

type WorkoutPageProps = {
  params: Promise<{
    sessionId: string;
  }>;
};

export default async function WorkoutPage(props: WorkoutPageProps) {
  const params = await props.params;
  const sessionId = params.sessionId;

  const session = await auth();
  if (!session?.user?.id) {
    return notFound();
  }

  // Fetch the session and the related ProgramDay and exercises
  const workoutSession = await prisma.workoutSession.findUnique({
    where: {
      id: sessionId,
      userId: session.user.id,
    },
    include: {
      programDay: {
        include: {
          exercises: {
            orderBy: { sortOrder: "asc" },
            include: { exercise: true },
          },
        },
      },
      exerciseLogs: {
        include: {
          sets: true,
        },
      },
    },
  });

  if (!workoutSession || !workoutSession.programDay) {
    return notFound();
  }

  if (workoutSession.status === "completed") {
    return (
      <div style={{ padding: "var(--space-6)", textAlign: "center" }}>
        <h2>This workout has already been completed.</h2>
      </div>
    );
  }

  return (
    <WorkoutTracker
      sessionId={workoutSession.id}
      programDay={workoutSession.programDay}
      exerciseLogs={workoutSession.exerciseLogs}
      startedAt={workoutSession.startedAt}
    />
  );
}
