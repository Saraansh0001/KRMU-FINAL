import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db/prisma";

// GET /api/projects — fetch the user's projects
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id },
    include: {
      skillLinks: {
        include: { skill: { select: { id: true, name: true, domain: true } } },
      },
    },
    orderBy: { lastUpdated: "desc" },
  });

  return NextResponse.json(projects);
}
