import React from "react";
import styles from "./Divider.module.css";

interface DividerProps {
  label?: string;
  className?: string;
}

export function Divider({ label, className }: DividerProps) {
  if (label) {
    return (
      <div className={`${styles.labeled} ${className || ""}`}>
        <span className={styles.line} />
        <span className={styles.label}>{label}</span>
        <span className={styles.line} />
      </div>
    );
  }

  return <hr className={`${styles.divider} ${className || ""}`} />;
}
