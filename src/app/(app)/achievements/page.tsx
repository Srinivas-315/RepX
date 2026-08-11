import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { NavIcon } from "@/components/ui/NavIcon";
import { getUserAchievements } from "@/actions/achievements.actions";
import { ACHIEVEMENT_DEFINITIONS } from "@/lib/achievements";

export default async function AchievementsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { achievements } = await getUserAchievements();
  const unlockedIds = new Set(achievements?.map((a) => a.type) || []);

  const unlocked = achievements || [];
  
  return (
    <div className="animate-fade-in" style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <PageHeader 
        title="Achievements" 
        subtitle="Track your progress and milestones." 
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "var(--space-4)", marginTop: "var(--space-4)" }}>
        {ACHIEVEMENT_DEFINITIONS.map((def) => {
          const isUnlocked = unlockedIds.has(def.id);
          const unlockedData = unlocked.find((a) => a.type === def.id);

          return (
            <Card 
              key={def.id} 
              padding="lg" 
              variant={isUnlocked ? "elevated" : "default"} 
              style={{
                opacity: isUnlocked ? 1 : 0.6,
                filter: isUnlocked ? "none" : "grayscale(80%)",
                transition: "all 0.2s ease-in-out",
                border: isUnlocked ? "1px solid var(--color-accent-primary)" : "1px solid var(--color-border)",
              }}
            >
              <div style={{ display: "flex", gap: "var(--space-4)", alignItems: "flex-start" }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: isUnlocked ? "rgba(187, 134, 252, 0.15)" : "var(--color-bg-elevated)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: isUnlocked ? "var(--color-accent-primary)" : "var(--color-text-muted)",
                  flexShrink: 0
                }}>
                  <NavIcon name={def.icon as React.ComponentProps<typeof NavIcon>["name"]} size={24} />
                </div>
                
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
                    <h3 style={{ fontSize: "var(--font-size-md)", fontWeight: "var(--font-weight-bold)", color: "var(--color-text-primary)", margin: 0 }}>
                      {def.name}
                    </h3>
                    {isUnlocked && (
                      <Badge variant="purple">Unlocked</Badge>
                    )}
                  </div>
                  
                  <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-2)" }}>
                    {def.description}
                  </p>
                  
                  {isUnlocked && unlockedData && (
                    <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
                      <NavIcon name="calendar" size={12} />
                      {new Date(unlockedData.achievedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
