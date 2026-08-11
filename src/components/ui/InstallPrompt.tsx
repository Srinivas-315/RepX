"use client";

import { useState, useEffect } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function InstallPrompt() {
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Detect if running in standalone mode (installed)
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || 
                             ('standalone' in window.navigator && (window.navigator as any).standalone);
    setIsStandalone(isStandaloneMode);
  }, []);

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
          Tap the Share button and select "Add to Home Screen" for the best experience.
        </p>
      </div>
    </div>
  );
}
