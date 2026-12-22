import "dotenv/config";
import { database } from "../src/lib/db";

async function main() {
  const email = process.env.TEST_USER_EMAIL?.trim().toLowerCase();
  const action = process.env.TEST_ACTION;

  if (!email) throw new Error("TEST_USER_EMAIL is required.");
  if (action !== "disable" && action !== "enable") {
    throw new Error("TEST_ACTION must be disable or enable.");
  }

  const db = database();

  try {
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, email: true, role: true },
    });

    if (!user || user.role !== "BUYER") {
      throw new Error("Only an existing Buyer account can be changed.");
    }

    const updated = await db.user.update({
      where: { id: user.id },
      data: { isActive: action === "enable" },
      select: { email: true, role: true, isActive: true },
    });

    console.table([updated]);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error("Account update failed:", error.message);
  process.exitCode = 1;
});