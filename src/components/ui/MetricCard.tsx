import React from "react";
import styles from "./MetricCard.module.css";

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  accent?: "default" | "purple" | "success" | "warning";
  className?: string;
}

export function MetricCard({ label, value, unit, icon, accent = "default", className }: MetricCardProps) {
  return (
    <div className={`${styles.card} ${styles[accent]} ${className || ""}`}>
      {icon && <div className={styles.icon}>{icon}</div>}
      <div className={styles.value}>
        {value}
        {unit && <span className={styles.unit}>{unit}</span>}
      </div>
      <div className={styles.label}>{label}</div>
    </div>
  );
}
