import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db/prisma";

// GET /api/integrations — fetch the user's integration statuses
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const integrations = await prisma.integration.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      platform: true,
      status: true,
      lastSynced: true,
    },
  });

  return NextResponse.json(integrations);
}

// POST /api/integrations — connect or update an integration
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { platform, accessToken } = body;

  if (!platform || !["github", "notion", "certification"].includes(platform)) {
    return NextResponse.json(
      { error: "Invalid platform" },
      { status: 400 }
    );
  }

  const integration = await prisma.integration.upsert({
    where: {
      userId_platform: {
        userId: session.user.id,
        platform,
      },
    },
    update: {
      accessToken: accessToken || undefined,
      status: accessToken ? "connected" : "disconnected",
      lastSynced: accessToken ? new Date() : undefined,
    },
    create: {
      userId: session.user.id,
      platform,
      accessToken: accessToken || null,
      status: accessToken ? "connected" : "disconnected",
    },
  });

  return NextResponse.json({
    id: integration.id,
    platform: integration.platform,
    status: integration.status,
    lastSynced: integration.lastSynced,
  });
}
