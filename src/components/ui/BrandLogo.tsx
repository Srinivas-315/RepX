import React from "react";
import styles from "./BrandLogo.module.css";

export type BrandLogoTheme = "dark" | "light" | "mono-white" | "mono-black";

export interface BrandLogoProps {
  variant?: "icon-only" | "lockup";
  theme?: BrandLogoTheme;
  size?: number; // size of the icon itself
  className?: string;
}

export function BrandLogo({
  variant = "lockup",
  theme = "dark",
  size = 32,
  className = "",
}: BrandLogoProps) {
  // Determine fill colors based on theme
  let inkFill = "#F4F3F7";
  let purpleFill = "#7C3AFF";
  let textInk = "#FFFFFF";

  if (theme === "light") {
    inkFill = "#0A0A0C";
    purpleFill = "#4C1D95";
    textInk = "#0A0A0C";
  } else if (theme === "mono-white") {
    inkFill = "#FFFFFF";
    purpleFill = "#FFFFFF";
    textInk = "#FFFFFF";
  } else if (theme === "mono-black") {
    inkFill = "#000000";
    purpleFill = "#000000";
    textInk = "#000000";
  }

  const iconSvg = (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      <path
        fill={inkFill}
        d="M48,20 L130,20 L140,30 L140,52 L72,52 L72,104 L40,104 L40,28 Z"
      />
      <path fill={purpleFill} d="M39,179 L153,65 L131,43 L17,157 Z" />
      <path fill={inkFill} d="M91,79 L176,164 L154,186 L69,101 Z" />
      <path fill={purpleFill} d="M88,96 L100,108 L88,120 L76,108 Z" />
    </svg>
  );

  if (variant === "icon-only") {
    return <span className={className}>{iconSvg}</span>;
  }

  // Lockup variant (Icon + Wordmark)
  // Determine font size relative to icon size. 
  // Base scale from HTML: Icon=56, Font=44. Ratio = 44/56 = ~0.785
  const fontSize = size * 0.785;

  return (
    <div className={`${styles.lockup} ${className}`} style={{ gap: size * 0.28 }}>
      {iconSvg}
      <div
        className={styles.word}
        style={{ fontSize, color: textInk }}
      >
        Rep<span style={{ color: purpleFill }}>X</span>
      </div>
    </div>
  );
}
