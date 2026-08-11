import React from "react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BodyweightTracker } from "@/components/bodyweight/BodyweightTracker";
import { getBodyweightHistory } from "@/actions/bodyweight.actions";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";

export default async function BodyweightProgressPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // Fetch user preference
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { weightUnit: true }
  });

  const history = await getBodyweightHistory();

  return (
    <div style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-6)" }}>
        <Link href="/progress" style={{ 
          padding: "var(--space-2) var(--space-4)", 
          borderRadius: "var(--radius-full)", 
          backgroundColor: "var(--color-bg-card)",
          color: "var(--color-text-secondary)",
          textDecoration: "none",
          border: "1px solid var(--color-border)",
          fontSize: "var(--font-size-sm)",
          fontWeight: "500"
        }}>
          Workouts
        </Link>
        <Link href="/progress/bodyweight" style={{ 
          padding: "var(--space-2) var(--space-4)", 
          borderRadius: "var(--radius-full)", 
          backgroundColor: "var(--color-accent-primary)",
          color: "white",
          textDecoration: "none",
          fontSize: "var(--font-size-sm)",
          fontWeight: "500"
        }}>
          Bodyweight
        </Link>
      </div>

      <PageHeader 
        title="Bodyweight Tracker ⚖️" 
        subtitle="Track your weight over time to monitor your bulk or cut."
      />

      <BodyweightTracker 
        initialRecords={history.data || []} 
        weightUnit={user?.weightUnit || "kg"} 
      />
    </div>
  );
}
