import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { NavIcon } from "@/components/ui/NavIcon";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default async function RecordsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // Fetch all PRs and group them by exercise
  const rawRecords = await prisma.personalRecord.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      exercise: true,
      session: true,
    },
    orderBy: {
      exerciseId: "asc",
    },
  });

  // Group by exerciseId
  const groupedRecords: Record<string, { exerciseName: string; records: typeof rawRecords }> = {};
  
  for (const record of rawRecords) {
    if (!groupedRecords[record.exerciseId]) {
      groupedRecords[record.exerciseId] = {
        exerciseName: record.exercise.name,
        records: [],
      };
    }
    groupedRecords[record.exerciseId].records.push(record);
  }

  const formatRecordValue = (type: string, value: number) => {
    switch (type) {
      case "best_weight":
      case "estimated_1rm":
      case "best_volume":
        return `${value.toLocaleString()} kg`;
      case "best_reps":
        return `${value} reps`;
      default:
        return value;
    }
  };

  const formatRecordLabel = (type: string) => {
    switch (type) {
      case "best_weight": return "Max Weight";
      case "estimated_1rm": return "Est. 1RM";
      case "best_volume": return "Max Volume";
      case "best_reps": return "Max Reps";
      default: return type.replace("_", " ");
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(new Date(date));
  };

  return (
    <div style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <PageHeader 
        title="Personal Records" 
        subtitle="Your best lifts and achievements."
        action={
          <Link href="/achievements" passHref>
            <Button variant="secondary" size="sm">
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                <NavIcon name="award" size={16} /> All Achievements
              </div>
            </Button>
          </Link>
        }
      />

      {Object.keys(groupedRecords).length === 0 ? (
        <EmptyState
          icon="trophy"
          title="No Records Yet"
          description="Keep pushing to set some PRs! They will show up here."
          action={
            <Link href="/dashboard">
              <Button variant="primary">Go to Dashboard</Button>
            </Link>
          }
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          {Object.values(groupedRecords).map((group, idx) => (
            <Card key={idx} padding="md">
              <h2 style={{ fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)", marginBottom: "var(--space-4)", borderBottom: "1px solid var(--color-border)", paddingBottom: "var(--space-2)" }}>
                {group.exerciseName}
              </h2>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                {group.records.map((rec) => (
                  <div key={rec.id} style={{ backgroundColor: "var(--color-bg-input)", padding: "var(--space-3)", borderRadius: "var(--radius-md)" }}>
                    <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>
                      {formatRecordLabel(rec.recordType)}
                    </div>
                    <div style={{ fontSize: "var(--font-size-xl)", fontWeight: "var(--font-weight-bold)", color: "var(--color-accent-primary)" }}>
                      {formatRecordValue(rec.recordType, rec.value)}
                    </div>
                    <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)", marginTop: "8px" }}>
                      {formatDate(rec.achievedAt)}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
