import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getExercises } from "@/actions/exercise.actions";
import { ExerciseLibrary } from "@/components/workout/ExerciseLibrary";

export default async function ExercisesPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { success, exercises, error } = await getExercises();

  if (!success) {
    return (
      <div style={{ padding: "var(--space-4)", textAlign: "center", color: "var(--color-accent-danger)" }}>
        {error}
      </div>
    );
  }

  return (
    <div style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <header style={{ marginBottom: "var(--space-6)" }}>
        <h1 style={{ fontSize: "var(--font-size-2xl)", color: "var(--color-text-primary)", marginBottom: "var(--space-2)" }}>
          Exercise Library
        </h1>
        <p style={{ color: "var(--color-text-secondary)" }}>
          Browse all exercises or create your own.
        </p>
      </header>

      <ExerciseLibrary initialExercises={exercises || []} currentUserId={session.user.id} />
    </div>
  );
}
