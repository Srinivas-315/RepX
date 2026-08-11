import React from "react";
import { getProfile } from "@/actions/settings.actions";
import { ClientLayout } from "./ClientLayout";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userName = "Settings";
  try {
    const profile = await getProfile();
    if (profile?.name) {
      userName = profile.name;
    }
  } catch (error) {
    // If not authenticated, let it fall back or let middleware handle it
  }

  return (
    <ClientLayout userName={userName}>
      {children}
    </ClientLayout>
  );
}
