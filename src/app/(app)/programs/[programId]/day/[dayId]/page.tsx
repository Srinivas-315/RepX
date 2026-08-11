import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { WorkoutEditor } from "@/components/workout/WorkoutEditor";
import { getExercises } from "@/actions/exercise.actions";

export default async function WorkoutEditorPage({ params }: { params: Promise<{ programId: string; dayId: string }> }) {
  const { programId, dayId } = await params;
  
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const day = await prisma.programDay.findUnique({
    where: { id: dayId },
    include: {
      program: true,
      exercises: {
        orderBy: { sortOrder: "asc" },
        include: { exercise: true }
      }
    }
  });

  if (!day || day.program.userId !== session.user.id || day.programId !== programId) {
    return (
      <div style={{ padding: "var(--space-4)", textAlign: "center", color: "var(--color-accent-danger)" }}>
        Day not found or unauthorized.
      </div>
    );
  }

  // Fetch exercises for the modal
  const { exercises } = await getExercises();

  return (
    <div style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <header style={{ marginBottom: "var(--space-6)" }}>
        <div style={{ marginBottom: "var(--space-2)" }}>
          <Link href={`/programs/${programId}`} style={{ color: "var(--color-accent-primary)", textDecoration: "none", fontSize: "var(--font-size-sm)" }}>
            ← Back to Schedule
          </Link>
        </div>
        <h1 style={{ fontSize: "var(--font-size-2xl)", color: "var(--color-text-primary)", marginBottom: "var(--space-1)" }}>
          {day.name}
        </h1>
        {day.emphasis && (
          <p style={{ color: "var(--color-text-secondary)" }}>
            {day.emphasis}
          </p>
        )}
      </header>

      <WorkoutEditor dayId={day.id} initialExercises={day.exercises} allExercises={exercises || []} currentUserId={session.user.id} />
    </div>
  );
}
