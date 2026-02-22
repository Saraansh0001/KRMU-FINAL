import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db/prisma";

// GET /api/skills — fetch the user's skills
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const skills = await prisma.skill.findMany({
    where: { userId: session.user.id },
    include: {
      projectLinks: {
        include: { project: { select: { id: true, name: true } } },
      },
      certLinks: {
        include: {
          certification: { select: { id: true, name: true } },
        },
      },
      timeline: {
        orderBy: { date: "desc" },
        take: 20,
      },
    },
    orderBy: { proficiency: "desc" },
  });

  return NextResponse.json(skills);
}
