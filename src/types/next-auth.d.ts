import type { DefaultSession } from "next-auth";

type CampusMartRole = "BUYER" | "VENDOR" | "ADMIN";

declare module "next-auth" {
  interface User {
    role: CampusMartRole;
    sessionVersion: number;
  }

  interface Session {
    user: {
      id: string;
      role: CampusMartRole;
      sessionVersion: number;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: CampusMartRole;
    sessionVersion?: number;
  }
}
