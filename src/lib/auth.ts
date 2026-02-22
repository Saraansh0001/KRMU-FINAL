import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import { findUserByEmail, findUserById, verifyPassword } from "@/lib/db/users";
import prisma from "@/lib/db/prisma";

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        const user = await findUserByEmail(email);
        if (!user) return null;

        const isValid = await verifyPassword(password, user.password);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "read:user user:email repo",
        },
      },
    }),
  ],
  pages: {
    signIn: "/login",
    newUser: "/onboarding",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
      }
      // Store GitHub access token when user signs in via GitHub OAuth
      if (account?.provider === "github" && account.access_token) {
        token.githubAccessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      if (token.githubAccessToken) {
        (session as unknown as Record<string, unknown>).githubAccessToken =
          token.githubAccessToken;
      }
      return session;
    },
    async signIn({ user, account }) {
      // For GitHub OAuth: ensure we have a local user record and store the token
      if (account?.provider === "github" && user.email) {
        try {
          let dbUser = await findUserByEmail(user.email);
          if (!dbUser) {
            // Create a new user from GitHub OAuth (no password needed)
            const bcrypt = await import("bcryptjs");
            const randomPassword = await bcrypt.hash(
              crypto.randomUUID(),
              12
            );
            dbUser = await prisma.user.create({
              data: {
                name: user.name || user.email.split("@")[0],
                email: user.email.toLowerCase(),
                password: randomPassword,
                image: user.image || null,
              },
            });
          }
          // Override the user.id with our DB id
          user.id = dbUser.id;

          // Save/update the GitHub integration
          await prisma.integration.upsert({
            where: {
              userId_platform: {
                userId: dbUser.id,
                platform: "github",
              },
            },
            update: {
              accessToken: account.access_token || null,
              status: "connected",
              lastSynced: new Date(),
            },
            create: {
              userId: dbUser.id,
              platform: "github",
              accessToken: account.access_token || null,
              status: "connected",
            },
          });
        } catch (error) {
          console.error("GitHub signIn callback error:", error);
          return false;
        }
      }
      return true;
    },
    async authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnProtectedRoute =
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/analytics") ||
        nextUrl.pathname.startsWith("/settings") ||
        nextUrl.pathname.startsWith("/skill") ||
        nextUrl.pathname.startsWith("/project") ||
        nextUrl.pathname.startsWith("/onboarding") ||
        nextUrl.pathname.startsWith("/processing");

      const isOnAuthRoute =
        nextUrl.pathname.startsWith("/login") ||
        nextUrl.pathname.startsWith("/signup");

      if (isOnProtectedRoute) {
        if (isLoggedIn) return true;
        return false; // Redirect to login
      }

      if (isOnAuthRoute && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
