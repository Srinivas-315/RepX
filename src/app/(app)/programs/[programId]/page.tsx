import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { WeeklySchedule } from "@/components/workout/WeeklySchedule";
import Link from "next/link";


export default async function ProgramSchedulePage({ params }: { params: Promise<{ programId: string }> }) {
  const { programId } = await params;
  
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const program = await prisma.workoutProgram.findUnique({
    where: { id: programId },
    include: {
      days: {
        orderBy: { dayOfWeek: "asc" },
        include: {
          exercises: {
            include: { exercise: { select: { id: true, name: true } } }
          }
        }
      }
    }
  });

  if (!program || program.userId !== session.user.id) {
    return (
      <div style={{ padding: "var(--space-4)", textAlign: "center", color: "var(--color-accent-danger)" }}>
        Program not found or unauthorized.
      </div>
    );
  }

  return (
    <div style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <header style={{ marginBottom: "var(--space-6)" }}>
        <div style={{ marginBottom: "var(--space-2)" }}>
          <Link href="/programs" style={{ color: "var(--color-accent-primary)", textDecoration: "none", fontSize: "var(--font-size-sm)" }}>
            ← Back to Programs
          </Link>
        </div>
        <h1 style={{ fontSize: "var(--font-size-2xl)", color: "var(--color-text-primary)", marginBottom: "var(--space-1)" }}>
          {program.name}
        </h1>
        <p style={{ color: "var(--color-text-secondary)" }}>
          Edit your weekly schedule.
        </p>
      </header>

      <WeeklySchedule days={program.days} />
    </div>
  );
}
