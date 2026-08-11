import React from "react";
import styles from "./Badge.module.css";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "purple";
type BadgeSize = "sm" | "md";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

export function Badge({ children, variant = "default", size = "sm", className }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[variant]} ${styles[size]} ${className || ""}`}>
      {children}
    </span>
  );
}
