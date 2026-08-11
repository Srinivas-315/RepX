import { Metadata } from "next";
import { getProfile } from "@/actions/settings.actions";
import { SettingsForm } from "./SettingsForm";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Settings | RepX",
  description: "Manage your RepX profile and preferences",
};

export default async function SettingsPage() {
  try {
    const profile = await getProfile();

    return (
      <main>
        <SettingsForm initialProfile={profile} />
      </main>
    );
  } catch (error) {
    redirect("/login");
  }
}
