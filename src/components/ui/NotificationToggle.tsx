"use client";

import React, { useState, useEffect } from "react";
import { subscribePush, unsubscribePush } from "@/actions/notification.actions";
import styles from "./NotificationToggle.module.css";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

interface NotificationToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function NotificationToggle({ checked, onChange }: NotificationToggleProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      setIsSupported(true);
    }
  }, []);

  const handleToggle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setError(null);

    if (!isSupported) {
      setError("Push notifications are not supported in this browser.");
      return;
    }

    try {
      if (isChecked) {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          throw new Error("Permission not granted for notifications");
        }

        const registration = await navigator.serviceWorker.ready;
        const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        
        if (!publicVapidKey) {
          throw new Error("VAPID public key not configured");
        }

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
        });

        // Send to server
        const subJson = subscription.toJSON();
        await subscribePush({
          endpoint: subJson.endpoint!,
          keys: {
            p256dh: subJson.keys?.p256dh!,
            auth: subJson.keys?.auth!,
          }
        });

        onChange(true);
      } else {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        
        if (subscription) {
          await unsubscribePush(subscription.endpoint);
          await subscription.unsubscribe();
        }
        
        onChange(false);
      }
    } catch (err) {
      console.error("Push subscription error:", err);
      setError(err instanceof Error ? err.message : "Failed to toggle notifications");
      // Revert the toggle on failure
      onChange(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.toggleWrapper}>
        <input 
          type="checkbox" 
          className={styles.toggleInput}
          checked={checked}
          onChange={handleToggle}
          disabled={!isSupported}
        />
      </div>
      {error && <div className={styles.error}>{error}</div>}
      {!isSupported && <div className={styles.warn}>Not supported in this browser. On iOS, you must Add to Home Screen first.</div>}
    </div>
  );
}
