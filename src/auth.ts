
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { database } from "@/lib/db";

const credentialsSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    Credentials({
      credentials: {
        email: {
          label: "University email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);

        if (!parsed.success) return null;

        const email = parsed.data.email.trim().toLowerCase();

        const user = await database().user.findUnique({
          where: { email },
          select: {
            id: true,
            name: true,
            email: true,
            passwordHash: true,
            role: true,
            sessionVersion: true,
            isActive: true,
          },
        });

        if (!user || !user.passwordHash || !user.isActive) {
          return null;
        }

        const passwordMatches = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash
        );

        if (!passwordMatches) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.sessionVersion = user.sessionVersion;
      }

      if (!token.sub || typeof token.sessionVersion !== "number") {
        return null;
      }

      // Check that the account and session are still valid.
      const currentUser = await database().user.findUnique({
        where: { id: token.sub },
        select: {
          isActive: true,
          sessionVersion: true,
        },
      });

      if (
        !currentUser ||
        !currentUser.isActive ||
        currentUser.sessionVersion !== token.sessionVersion
      ) {
        return null;
      }

      return token;
    },

    async session({ session, token }) {
      const role = token.role;
      const version = token.sessionVersion;

      if (
        session.user &&
        token.sub &&
        (role === "BUYER" || role === "VENDOR" || role === "ADMIN") &&
        typeof version === "number"
      ) {
        session.user.id = token.sub;
        session.user.role = role;
        session.user.sessionVersion = version;
      }

      return session;
    },
  },
});
