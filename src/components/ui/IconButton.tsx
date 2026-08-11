import React from "react";
import styles from "./IconButton.module.css";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "danger" | "success";
  size?: "sm" | "md";
  label: string;
  children: React.ReactNode;
}

export function IconButton({
  variant = "default",
  size = "md",
  label,
  children,
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      className={`${styles.iconButton} ${styles[variant]} ${styles[size]} ${className || ""}`}
      aria-label={label}
      title={label}
      {...props}
    >
      {children}
    </button>
  );
}
