"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { updateProfile } from "@/actions/settings.actions";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { NotificationToggle } from "@/components/ui/NotificationToggle";
import { PageHeader } from "@/components/ui/PageHeader";
import styles from "./settings.module.css";

interface SettingsFormProps {
  initialProfile: {
    name: string;
    email: string;
    timezone: string;
    weightUnit: string;
    theme: string;
    notificationsEnabled: boolean;
    reminderTime: string | null;
  };
}

export function SettingsForm({ initialProfile }: SettingsFormProps) {
  const router = useRouter();
  
  const [name, setName] = useState(initialProfile.name);
  const [timezone, setTimezone] = useState(initialProfile.timezone);
  const [weightUnit, setWeightUnit] = useState(initialProfile.weightUnit);
  const [theme, setTheme] = useState(initialProfile.theme);
  const [notificationsEnabled, setNotificationsEnabled] = useState(initialProfile.notificationsEnabled);
  const [reminderTime, setReminderTime] = useState(initialProfile.reminderTime || "");
  
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await updateProfile({
        name,
        timezone,
        weightUnit,
        theme,
        notificationsEnabled,
        reminderTime: reminderTime || null,
      });
      
      setToast(true);
      setTimeout(() => setToast(false), 3000);
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Failed to save settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <form onSubmit={handleSave} className={styles.container} style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      {toast && <div className={styles.toast}>Settings saved successfully</div>}
      
      <PageHeader 
        title="Settings" 
        subtitle="Manage your account and preferences"
      />

      <Card padding="lg" className={styles.section}>
        <h2 className={styles.sectionTitle}>Profile</h2>
        <div className={styles.formGroup}>
          <Input
            label="Email"
            type="email"
            value={initialProfile.email}
            disabled
          />
          <Input
            label="Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
      </Card>

      <Card padding="lg" className={styles.section}>
        <h2 className={styles.sectionTitle}>Preferences</h2>
        
        <div className={styles.formRow}>
          <div className={styles.rowLabel}>
            <span className={styles.rowTitle}>Timezone</span>
            <span className={styles.rowDescription}>Used for workouts and reminders</span>
          </div>
          <select 
            className={styles.select}
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
          >
            <option value="UTC">UTC</option>
            <option value="America/New_York">Eastern Time (US)</option>
            <option value="America/Chicago">Central Time (US)</option>
            <option value="America/Denver">Mountain Time (US)</option>
            <option value="America/Los_Angeles">Pacific Time (US)</option>
            <option value="Europe/London">London (GMT)</option>
            <option value="Europe/Paris">Central Europe (CET)</option>
            <option value="Asia/Tokyo">Tokyo (JST)</option>
            <option value="Asia/Kolkata">India (IST)</option>
            <option value="Australia/Sydney">Sydney (AEST)</option>
          </select>
        </div>

        <div className={styles.formRow}>
          <div className={styles.rowLabel}>
            <span className={styles.rowTitle}>Weight Unit</span>
            <span className={styles.rowDescription}>kg or lbs</span>
          </div>
          <select 
            className={styles.select}
            value={weightUnit}
            onChange={(e) => setWeightUnit(e.target.value)}
          >
            <option value="kg">Kilograms (kg)</option>
            <option value="lbs">Pounds (lbs)</option>
          </select>
        </div>

        <div className={styles.formRow}>
          <div className={styles.rowLabel}>
            <span className={styles.rowTitle}>Theme</span>
            <span className={styles.rowDescription}>App appearance</span>
          </div>
          <select 
            className={styles.select}
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="system">System Default</option>
            <option value="dark">Dark Mode</option>
            <option value="light">Light Mode</option>
          </select>
        </div>
      </Card>

      <Card padding="lg" className={styles.section}>
        <h2 className={styles.sectionTitle}>Notifications</h2>
        
        <div className={styles.formRow}>
          <div className={styles.rowLabel}>
            <span className={styles.rowTitle}>Workout Reminders</span>
            <span className={styles.rowDescription}>Receive push notifications for workouts</span>
          </div>
          <NotificationToggle 
            checked={notificationsEnabled}
            onChange={setNotificationsEnabled}
          />
        </div>

        {notificationsEnabled && (
          <div className={styles.formGroup}>
            <Input
              label="Reminder Time"
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              required={notificationsEnabled}
            />
          </div>
        )}
      </Card>

      <div className={styles.actions}>
        <Button type="submit" isLoading={isLoading} variant="primary">
          Save Settings
        </Button>
      </div>

      <div className={styles.dangerZone}>
        <h3 className={styles.dangerTitle}>Account Actions</h3>
        <Button 
          type="button" 
          variant="secondary" 
          onClick={handleSignOut}
          fullWidth
        >
          Sign Out
        </Button>
      </div>
    </form>
  );
}
