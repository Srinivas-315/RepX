import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { z } from "zod";

const forgotPasswordSchema = z.object({
  email: z.string().email().transform((val) => val.toLowerCase().trim()),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = forgotPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const { email } = result.data;

    // Validate email configuration early — before any DB writes
    const emailFrom = process.env.EMAIL_USER;
    if (!emailFrom || !process.env.EMAIL_PASS) {
      console.error("Forgot password error: EMAIL_USER or EMAIL_PASS environment variable is not configured");
      return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }

    // Rate limiting: Check if a token was created in the last 1 minute
    const existingTokens = await prisma.passwordResetToken.findMany({
      where: { email },
      orderBy: { createdAt: "desc" },
      take: 1,
    });

    if (existingTokens.length > 0) {
      const lastToken = existingTokens[0];
      const timeSinceCreation = Date.now() - lastToken.createdAt.getTime();
      if (timeSinceCreation < 60 * 1000) {
        return NextResponse.json({ success: true, message: "If the email is registered, a reset code was sent." });
      }
    }

    // Delete existing tokens
    await prisma.passwordResetToken.deleteMany({
      where: { email },
    });

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Simulate delay to prevent timing attacks
      await new Promise((resolve) => setTimeout(resolve, 500));
      return NextResponse.json({ success: true, message: "If the email is registered, a reset code was sent." });
    }

    // Generate 6 digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const tokenHash = await bcrypt.hash(code, 10);
    
    // 10 minutes expiry
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Create transporter before DB write to validate SMTP config
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: emailFrom,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Create token in DB
    await prisma.passwordResetToken.create({
      data: {
        email,
        tokenHash,
        expiresAt,
      },
    });

    // Send email
    const info = await transporter.sendMail({
      from: `"RepX" <${emailFrom}>`,
      to: email,
      subject: "RepX Password Reset Code",
      html: `<p>Your password reset code is: <strong>${code}</strong></p><p>This code will expire in 10 minutes.</p>`,
    });

    console.log("Password reset email sent. Message ID:", info.messageId);

    return NextResponse.json({ success: true, message: "If the email is registered, a reset code was sent." });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    console.error("Forgot password error:", errMsg);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}