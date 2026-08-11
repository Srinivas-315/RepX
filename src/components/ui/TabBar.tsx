"use client";

import React from "react";
import styles from "./TabBar.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface TabItem {
  label: string;
  href: string;
}

interface TabBarProps {
  items: TabItem[];
  className?: string;
}

export function TabBar({ items, className }: TabBarProps) {
  const pathname = usePathname();

  return (
    <nav className={`${styles.tabBar} ${className || ""}`}>
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.tab} ${isActive ? styles.active : ""}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
