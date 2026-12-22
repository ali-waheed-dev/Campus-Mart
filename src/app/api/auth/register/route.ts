
import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { database } from "@/lib/db";

export const runtime = "nodejs";

// Basic single-process rate limiter.
// Production deployments with multiple instances need a shared store.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const registrationAttempts = new Map<
  string,
  { count: number; resetAt: number }
>();

const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
});

function getClientKey(request: Request) {
  // Trust these headers only when your deployment proxy sets them safely.
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

function checkRateLimit(key: string) {
  const now = Date.now();
  const record = registrationAttempts.get(key);

  if (!record || now >= record.resetAt) {
    registrationAttempts.set(key, {
      count: 1,
      resetAt: now + WINDOW_MS,
    });
    return { allowed: true, retryAfter: 0 };
  }

  if (record.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfter: Math.ceil((record.resetAt - now) / 1000),
    };
  }

  record.count++;
  return { allowed: true, retryAfter: 0 };
}

export async function POST(request: Request) {
  try {
    // Reject cross-origin or requests without an Origin header.
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return NextResponse.json(
        { message: "Invalid request origin." },
        { status: 403 }
      );
    }

    // Apply rate limiting before processing the registration body.
    const clientKey = getClientKey(request);
    const rateLimit = checkRateLimit(clientKey);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { message: "Too many registration attempts. Please try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        }
      );
    }

    const body: unknown = await request.json();
    const parsed = registrationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Please provide a valid name, email, and password." },
        { status: 400 }
      );
    }

    const { name, password } = parsed.data;
    const email = parsed.data.email.toLowerCase();

    if (Buffer.byteLength(password, "utf8") > 72) {
      return NextResponse.json(
        { message: "Password must not exceed 72 UTF-8 bytes." },
        { status: 400 }
      );
    }

    const db = database();

    const existingUser = await db.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Unable to create an account with these details." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "BUYER",
      },
      select: { id: true },
    });

    return NextResponse.json(
      { message: "Account created successfully. You can now log in." },
      { status: 201 }
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "Unable to create an account with these details." },
        { status: 409 }
      );
    }

    console.error("Registration error:", error);

    return NextResponse.json(
      { message: "Unable to create your account right now." },
      { status: 500 }
    );
  }
}
