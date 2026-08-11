import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getPrograms } from "@/actions/program.actions";
import { ProgramList } from "@/components/workout/ProgramList";

export default async function ProgramsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { success, programs, error } = await getPrograms();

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
          My Programs
        </h1>
        <p style={{ color: "var(--color-text-secondary)" }}>
          Manage your workout programs and set your active schedule.
        </p>
      </header>

      <ProgramList initialPrograms={programs || []} />
    </div>
  );
}
