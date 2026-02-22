// User database operations backed by Prisma (SQLite)
import bcrypt from "bcryptjs";
import prisma from "./prisma";

// Re-export the Prisma User type fields we expose
export interface StoredUser {
  id: string;
  name: string;
  email: string;
  password: string;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  return prisma.user.findUnique({
    where: { id },
  });
}

export async function createUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<StoredUser> {
  const email = data.email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);

  return prisma.user.create({
    data: {
      name: data.name,
      email,
      password: hashedPassword,
    },
  });
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}
