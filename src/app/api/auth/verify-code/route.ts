import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import crypto from "crypto";

const verifyCodeSchema = z.object({
  email: z.string().email().transform((val) => val.toLowerCase().trim()),
  code: z.string().length(6),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = verifyCodeSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid email or code format" }, { status: 400 });
    }

    const { email, code } = result.data;

    // Find the latest token for this email
    const resetTokens = await prisma.passwordResetToken.findMany({
      where: { email },
      orderBy: { createdAt: "desc" },
      take: 1,
    });

    if (resetTokens.length === 0) {
      return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
    }

    const resetTokenRecord = resetTokens[0];

    // Check expiry
    if (resetTokenRecord.expiresAt < new Date()) {
      return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
    }

    // Check attempts
    if (resetTokenRecord.attempts >= 5) {
      await prisma.passwordResetToken.delete({ where: { id: resetTokenRecord.id } });
      return NextResponse.json({ error: "Too many failed attempts. Please request a new code." }, { status: 429 });
    }

    // Verify hash
    const isValid = await bcrypt.compare(code, resetTokenRecord.tokenHash);

    if (!isValid) {
      // Increment attempts
      await prisma.passwordResetToken.update({
        where: { id: resetTokenRecord.id },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
    }

    // Valid code! Create a reset_token for the final step
    const resetToken = crypto.randomBytes(32).toString("hex");

    await prisma.passwordResetToken.update({
      where: { id: resetTokenRecord.id },
      data: { resetToken },
    });

    return NextResponse.json({ success: true, resetToken });
  } catch (error) {
    console.error("Verify code error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}