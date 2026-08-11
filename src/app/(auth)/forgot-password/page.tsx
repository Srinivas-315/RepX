"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import styles from "./page.module.css";

export default function ForgotPasswordPage() {
  const router = useRouter();
  
  const [step, setStep] = useState<"email" | "verify" | "reset">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to request code");
      } else {
        setMessage("If an account exists, a reset code was sent.");
        setStep("verify");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid code");
      } else {
        setResetToken(data.resetToken);
        setMessage("Code verified. Please enter a new password.");
        setStep("reset");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to reset password");
      } else {
        setMessage("Password reset successfully. You can now sign in.");
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <BrandLogo variant="lockup" theme="dark" size={48} />
        </div>
        <p className={styles.subtitle}>Reset your password</p>
      </div>

      <Card padding="lg">
        {step === "email" && (
          <form onSubmit={handleRequestCode} className={styles.form}>
            {error && <div className={styles.errorAlert}>{error}</div>}
            
            <p className={styles.description}>Enter your email address and we will send you a 6-digit verification code.</p>

            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />

            <Button type="submit" fullWidth isLoading={isLoading}>
              Send Verification Code
            </Button>
          </form>
        )}

        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className={styles.form}>
            {message && !error && <div className={styles.successAlert}>{message}</div>}
            {error && <div className={styles.errorAlert}>{error}</div>}
            
            <p className={styles.description}>Enter the 6-digit code sent to your email.</p>

            <Input
              label="Verification Code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="123456"
              maxLength={6}
              required
            />

            <Button type="submit" fullWidth isLoading={isLoading}>
              Verify Code
            </Button>
            
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
               <button 
                 type="button" 
                 onClick={() => setStep("email")} 
                 className={styles.textButton}
               >
                 Back to email
               </button>
            </div>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleResetPassword} className={styles.form}>
            {message && !error && <div className={styles.successAlert}>{message}</div>}
            {error && <div className={styles.errorAlert}>{error}</div>}
            
            <p className={styles.description}>Enter your new password below.</p>

            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              minLength={8}
              required
            />

            <Button type="submit" fullWidth isLoading={isLoading} disabled={!!message && !error}>
              Reset Password
            </Button>
          </form>
        )}
      </Card>

      <div className={styles.footer}>
        <p>
          Remember your password?{" "}
          <Link href="/login" className={styles.link}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
