import "dotenv/config";
import bcrypt from "bcryptjs";
import { database } from "../src/lib/db";

async function main() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || name.length < 2 || name.length > 80) {
    throw new Error("Admin name must contain 2–80 characters.");
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("A valid admin email is required.");
  }

  if (!password || password.length < 12 || password.length > 128) {
    throw new Error("Admin password must contain 12–128 characters.");
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Admin password must not exceed 72 UTF-8 bytes.");
  }

  const db = database();

  try {
    const existingAdmins = await db.user.count({
      where: { role: "ADMIN" },
    });

    if (existingAdmins > 0) {
      throw new Error(
        "An Admin account already exists. Bootstrap cancelled."
      );
    }

    const existingUser = await db.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw new Error(
        "This email already belongs to an account. No account was changed."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log("Admin account created successfully.");
    console.table([admin]);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error("Admin bootstrap failed:", error.message);
  process.exitCode = 1;
});