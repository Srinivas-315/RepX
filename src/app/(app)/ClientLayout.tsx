"use client";

import React from "react";
import styles from "./layout.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "@/components/ui/NavIcon";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function ClientLayout({
  children,
  userName,
}: {
  children: React.ReactNode;
  userName: string;
}) {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: "home" as const },
    { label: "Schedule", href: "/schedule", icon: "schedule" as const },
    { label: "History", href: "/history", icon: "history" as const },
    { label: "Progress", href: "/progress", icon: "chart" as const },
    { label: "Records", href: "/records", icon: "trophy" as const },
  ];

  const mobileNavItems = [
    { label: "Home", href: "/dashboard", icon: "home" as const },
    { label: "Plan", href: "/schedule", icon: "schedule" as const },
    // FAB injected between these
    { label: "Log", href: "/history", icon: "history" as const },
    { label: "Settings", href: "/settings", icon: "settings" as const },
  ];

  return (
    <div className={styles.appContainer}>
      {/* Desktop Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <BrandLogo variant="lockup" theme="dark" size={32} />
          </Link>
        </div>
        
        <div className={styles.quickActions}>
          <Link href="/dashboard" className={styles.quickActionButton}>
            <NavIcon name="plus" size={16} />
            Start Workout
          </Link>
        </div>
        
        <nav className={styles.sidebarNav}>
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
              >
                <NavIcon name={item.icon} size={20} className={styles.navIcon} />
                {item.label}
              </Link>
            );
          })}
          
          <Link 
            href="/settings" 
            className={`${styles.navLink} ${pathname === "/settings" ? styles.navLinkActive : ""}`}
            style={{ marginTop: 'auto' }}
          >
            <NavIcon name="settings" size={20} className={styles.navIcon} />
            Settings
          </Link>
        </nav>

        <div className={styles.sidebarFooter}>
          <Link 
            href="/settings" 
            className={`${styles.navLink} ${pathname === "/settings" ? styles.navLinkActive : ""}`}
          >
            <NavIcon name="user" size={20} className={styles.navIcon} />
            {userName}
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={styles.mainContent}>
        {/* Mobile Header (Brand Logo) */}
        <header className={styles.mobileHeader}>
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <BrandLogo variant="lockup" theme="dark" size={24} />
          </Link>
        </header>
        
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className={styles.mobileNav}>
        {mobileNavItems.map((item, idx) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <React.Fragment key={item.href}>
              {idx === 2 && (
                <div className={styles.fabWrapper}>
                  <Link href="/dashboard" className={styles.fab} aria-label="Start Workout">
                    <NavIcon name="dumbbell" size={24} />
                  </Link>
                </div>
              )}
              <Link 
                href={item.href} 
                className={`${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ""}`}
              >
                <NavIcon name={item.icon} size={24} className={styles.mobileIcon} />
                <span className={styles.mobileLabel}>{item.label}</span>
              </Link>
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}
