import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db/prisma";

// GET /api/graph — fetch the user's knowledge graph
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const [nodes, edges] = await Promise.all([
    prisma.graphNode.findMany({
      where: { userId },
      orderBy: { weight: "desc" },
    }),
    prisma.graphEdge.findMany({
      where: { userId },
    }),
  ]);

  // Transform DB rows to the frontend KnowledgeGraph format
  const graph = {
    nodes: nodes.map((n) => ({
      id: n.id,
      label: n.label,
      type: n.type,
      weight: n.weight,
      domain: n.domain,
      color: n.color,
      metadata: n.metadata ? JSON.parse(n.metadata) : undefined,
      position:
        n.posX != null && n.posY != null && n.posZ != null
          ? { x: n.posX, y: n.posY, z: n.posZ }
          : undefined,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.sourceId,
      target: e.targetId,
      type: e.type,
      strength: e.strength,
      label: e.label,
    })),
  };

  return NextResponse.json(graph);
}
