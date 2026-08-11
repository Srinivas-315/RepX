"use client";

import { useState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function InstallPrompt() {
  const [isIOS] = useState(() => {
    if (typeof window !== "undefined") {
      const userAgent = window.navigator.userAgent.toLowerCase();
      return /iphone|ipad|ipod/.test(userAgent);
    }
    return false;
  });
  
  const [isStandalone] = useState(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia('(display-mode: standalone)').matches || 
             ('standalone' in window.navigator && !!(window.navigator as Record<string, unknown>).standalone);
    }
    return false;
  });

  if (isStandalone || !isIOS) {
    return null; // Don't show if already installed or not on iOS
  }

  return (
    <div style={{
      padding: "16px",
      backgroundColor: "var(--color-bg-elevated)",
      borderBottom: "1px solid var(--color-border)",
      display: "flex",
      alignItems: "center",
      gap: "16px",
      fontSize: "0.875rem"
    }}>
      <BrandLogo variant="icon-only" theme="dark" size={36} />
      <div>
        <strong>Install RepX</strong>
        <p style={{ margin: "4px 0 0 0", color: "var(--color-text-secondary)" }}>
          Tap the Share button and select &quot;Add to Home Screen&quot; for the best experience.
        </p>
      </div>
    </div>
  );
}
