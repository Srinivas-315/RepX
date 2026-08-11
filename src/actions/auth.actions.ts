"use server";

import { prisma } from "@/lib/prisma";
import { RegisterInput, registerSchema } from "@/lib/validations";
import bcrypt from "bcryptjs";

import { createDefaultProgram } from "./workout.actions";

export async function registerUser(data: RegisterInput) {
  try {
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

    // Create user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        passwordHash,
      },
    });

    // Create default workout program for user here
    await createDefaultProgram(user.id);

    return { success: true, email: user.email };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "An unexpected error occurred during registration" };
  }
}
