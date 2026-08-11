"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyEmailCode, resendVerificationEmail } from "@/actions/auth.actions";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import styles from "../login/page.module.css";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email");

  const [email, setEmail] = useState(emailParam || "");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email || !code) {
      setError("Email and code are required");
      return;
    }

    if (code.length !== 6) {
      setError("Code must be 6 digits");
      return;
    }

    setIsLoading(true);
    try {
      const res = await verifyEmailCode(email, code);
      if (res.error) {
        setError(res.error);
      } else if (res.success) {
        setMessage("Email verified successfully! Redirecting...");
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1500);
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError("Please enter your email address to resend the code");
      return;
    }

    if (resendCooldown > 0) return;

    setError("");
    setMessage("");
    setIsLoading(true);
    try {
      const res = await resendVerificationEmail(email);
      if (res.error) {
        setError(res.error);
      } else if (res.success) {
        setMessage("A new verification code has been sent to your email");
        setResendCooldown(60);
      }
    } catch {
      setError("Failed to resend verification email");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
          <BrandLogo variant="lockup" theme="dark" size={48} />
        </div>
        <p className={styles.subtitle}>Verify your email</p>
        <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem", marginTop: "8px" }}>
          Enter the 6-digit code we sent to your email.
        </p>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorAlert}>{error}</div>}
          {message && <div style={{ color: "var(--color-success)", padding: "12px", backgroundColor: "rgba(46, 204, 113, 0.1)", borderRadius: "var(--radius-md)", fontSize: "0.875rem", marginBottom: "16px" }}>{message}</div>}

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
            name="email"
            readOnly={!!emailParam}
          />

          <Input
            label="Verification Code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="000000"
            required
            maxLength={6}
            style={{ letterSpacing: "4px", textAlign: "center", fontSize: "1.25rem" }}
          />

          <Button type="submit" fullWidth isLoading={isLoading} disabled={!email || code.length !== 6}>
            Verify Email
          </Button>
        </form>
      </Card>

      <div className={styles.footer}>
        <p>
          <button
            type="button"
            onClick={handleResend}
            disabled={isLoading || resendCooldown > 0}
            className={styles.link}
            style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}
          >
            {resendCooldown > 0
              ? `Resend code in ${resendCooldown}s`
              : "Didn't receive a code? Resend"}
          </button>
        </p>
        <p style={{ marginTop: "16px" }}>
          <Link href="/login" className={styles.link}>
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className={styles.wrapper}><p style={{ color: "var(--color-text-secondary)", textAlign: "center" }}>Loading...</p></div>}>
      <VerifyEmailForm />
    </Suspense>
  );
}
