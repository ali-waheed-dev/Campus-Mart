import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForDb = globalThis as unknown as { campusmartDb?: PrismaClient };
let productionClient: PrismaClient | undefined;
export function database() {
  if (globalForDb.campusmartDb) return globalForDb.campusmartDb;
  if (productionClient) return productionClient;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required");
  const client = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  if (process.env.NODE_ENV !== "production") globalForDb.campusmartDb = client;
  else productionClient = client;
  return client;
}

