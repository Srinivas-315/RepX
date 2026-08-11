"use server";

import { prisma } from "@/lib/prisma";
import { RegisterInput, registerSchema } from "@/lib/validations";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

import { createDefaultProgram } from "./workout.actions";

// Helper function to send the verification email
async function sendVerificationEmailInternal(email: string) {
  // Check rate limit (60 seconds)
  const existingTokens = await prisma.emailVerificationToken.findMany({
    where: { email },
    orderBy: { createdAt: "desc" },
    take: 1,
  });

  if (existingTokens.length > 0) {
    const lastToken = existingTokens[0];
    const timeSinceCreation = Date.now() - lastToken.createdAt.getTime();
    if (timeSinceCreation < 60 * 1000) {
      return { error: "Please wait before requesting another code." };
    }
  }

  // Delete existing tokens for this email
  await prisma.emailVerificationToken.deleteMany({
    where: { email },
  });

  // Generate 6 digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const tokenHash = await bcrypt.hash(code, 10);
  
  // 10 minutes expiry
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.emailVerificationToken.create({
    data: {
      email,
      tokenHash,
      expiresAt,
    },
  });

  const emailFrom = process.env.EMAIL_USER;

  if (!emailFrom || !process.env.EMAIL_PASS) {
    console.error("Missing EMAIL_USER or EMAIL_PASS environment variables");
    return { error: "Email configuration error. Please try again later." };
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: emailFrom,
      pass: process.env.EMAIL_PASS,
    },
  });

  // Send email
  await transporter.sendMail({
    from: `"RepX" <${emailFrom}>`,
    to: email,
    subject: "RepX Email Verification Code",
    html: `<p>Your email verification code is: <strong>${code}</strong></p><p>This code will expire in 10 minutes.</p>`,
  });

  return { success: true };
}

export async function registerUser(data: RegisterInput) {
  try {
    // Validate email configuration first
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error("Missing EMAIL_USER or EMAIL_PASS environment variables");
      return { error: "Email configuration error. Please try again later." };
    }

    // Validate input
    const validatedData = registerSchema.safeParse(data);
    
    if (!validatedData.success) {
      return { 
        error: "Invalid data provided", 
        details: validatedData.error.flatten().fieldErrors 
      };
    }

    const { email, name, password } = validatedData.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return { error: "A user with this email already exists" };
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user with emailVerified = null (Prisma default for optional DateTime)
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        passwordHash,
      },
    });

    // Create default workout program for user here
    await createDefaultProgram(user.id);

    // Send verification email
    const emailResult = await sendVerificationEmailInternal(email.toLowerCase());
    if (emailResult.error) {
      return { error: emailResult.error };
    }

    return { success: true, email: user.email };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "An unexpected error occurred during registration" };
  }
}

export async function resendVerificationEmail(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return { error: "User not found" };
    }

    if (user.emailVerified) {
      return { error: "Email is already verified" };
    }

    const emailResult = await sendVerificationEmailInternal(email.toLowerCase());
    if (emailResult.error) {
      return { error: emailResult.error };
    }

    return { success: true };
  } catch (error) {
    console.error("Resend email error:", error);
    return { error: "An unexpected error occurred while resending the email" };
  }
}

export async function verifyEmailCode(email: string, code: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return { error: "User not found" };
    }

    if (user.emailVerified) {
      return { error: "Email is already verified" };
    }

    const tokenRecord = await prisma.emailVerificationToken.findFirst({
      where: { email: email.toLowerCase() },
      orderBy: { createdAt: "desc" },
    });

    if (!tokenRecord) {
      return { error: "No verification code found. Please request a new one." };
    }

    if (tokenRecord.attempts >= 5) {
      await prisma.emailVerificationToken.delete({ where: { id: tokenRecord.id } });
      return { error: "Too many incorrect attempts. Please request a new verification code." };
    }

    if (new Date() > tokenRecord.expiresAt) {
      return { error: "This verification code has expired. Please request a new code." };
    }

    const isValid = await bcrypt.compare(code, tokenRecord.tokenHash);

    if (!isValid) {
      await prisma.emailVerificationToken.update({
        where: { id: tokenRecord.id },
        data: { attempts: tokenRecord.attempts + 1 },
      });
      return { error: "That verification code is incorrect. Please try again." };
    }

    // Mark as verified
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    });

    // Clean up tokens
    await prisma.emailVerificationToken.deleteMany({
      where: { email: email.toLowerCase() },
    });

    return { success: true };
  } catch (error) {
    console.error("Verify email error:", error);
    return { error: "An unexpected error occurred while verifying the code" };
  }
}
