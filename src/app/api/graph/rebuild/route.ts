// POST /api/graph/rebuild — Rebuild the knowledge graph from current skills/projects/certs
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db/prisma";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  try {
    // Fetch all user data
    const [user, skills, projects, certifications] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.skill.findMany({
        where: { userId },
        include: { projectLinks: true, certLinks: true },
      }),
      prisma.project.findMany({ where: { userId } }),
      prisma.certification.findMany({ where: { userId } }),
    ]);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Delete old graph data
    await prisma.graphEdge.deleteMany({ where: { userId } });
    await prisma.graphNode.deleteMany({ where: { userId } });

    // Domain color mapping
    const DOMAIN_COLORS: Record<string, string> = {
      frontend: "#3B82F6",
      backend: "#10B981",
      database: "#F59E0B",
      devops: "#8B5CF6",
      mobile: "#EC4899",
      data: "#06B6D4",
      systems: "#EF4444",
      other: "#6B7280",
    };

    // ============ Create Nodes ============

    // Student (center) node
    const studentNode = await prisma.graphNode.create({
      data: {
        userId,
        label: user.name,
        type: "student",
        weight: 1.0,
        color: "#FFFFFF",
        posX: 0,
        posY: 0,
        posZ: 0,
      },
    });

    // Skill nodes
    const skillNodeMap = new Map<string, string>(); // skillId → nodeId
    for (const skill of skills) {
      const node = await prisma.graphNode.create({
        data: {
          userId,
          label: skill.name,
          type: "skill",
          weight: skill.proficiency / 100,
          domain: skill.domain,
          color: DOMAIN_COLORS[skill.domain] || DOMAIN_COLORS.other,
          skillId: skill.id,
          metadata: JSON.stringify({
            proficiency: skill.proficiency,
            confidence: skill.confidence,
          }),
        },
      });
      skillNodeMap.set(skill.id, node.id);
    }

    // Project nodes
    const projectNodeMap = new Map<string, string>();
    for (const project of projects) {
      const node = await prisma.graphNode.create({
        data: {
          userId,
          label: project.name,
          type: "project",
          weight: Math.min(project.contributionCount / 50, 1),
          domain: project.language
            ? DOMAIN_COLORS[project.language.toLowerCase()]
              ? project.language.toLowerCase()
              : undefined
            : undefined,
          color: "#F97316",
          projectId: project.id,
          metadata: JSON.stringify({
            source: project.source,
            url: project.repositoryUrl,
          }),
        },
      });
      projectNodeMap.set(project.id, node.id);
    }

    // Certification nodes
    const certNodeMap = new Map<string, string>();
    for (const cert of certifications) {
      const node = await prisma.graphNode.create({
        data: {
          userId,
          label: cert.name,
          type: "certification",
          weight: 0.7,
          color: "#FBBF24",
          certId: cert.id,
          metadata: JSON.stringify({
            issuer: cert.issuer,
            dateEarned: cert.dateEarned,
          }),
        },
      });
      certNodeMap.set(cert.id, node.id);
    }

    // ============ Create Edges ============

    // Student → Skill edges (the student knows these skills)
    for (const skill of skills) {
      const skillNodeId = skillNodeMap.get(skill.id);
      if (skillNodeId) {
        await prisma.graphEdge.create({
          data: {
            userId,
            sourceId: studentNode.id,
            targetId: skillNodeId,
            type: "uses",
            strength: skill.proficiency / 100,
            label: `${skill.proficiency}%`,
          },
        });
      }
    }

    // Project → Skill edges
    for (const skill of skills) {
      for (const link of skill.projectLinks) {
        const projectNodeId = projectNodeMap.get(link.projectId);
        const skillNodeId = skillNodeMap.get(skill.id);
        if (projectNodeId && skillNodeId) {
          await prisma.graphEdge.create({
            data: {
              userId,
              sourceId: projectNodeId,
              targetId: skillNodeId,
              type: "uses",
              strength: 0.6,
            },
          });
        }
      }
    }

    // Certification → Skill edges
    for (const skill of skills) {
      for (const link of skill.certLinks) {
        const certNodeId = certNodeMap.get(link.certificationId);
        const skillNodeId = skillNodeMap.get(skill.id);
        if (certNodeId && skillNodeId) {
          await prisma.graphEdge.create({
            data: {
              userId,
              sourceId: certNodeId,
              targetId: skillNodeId,
              type: "certified_in",
              strength: 0.8,
            },
          });
        }
      }
    }

    // Skill → Skill edges (same domain = related)
    const skillList = Array.from(skillNodeMap.entries());
    for (let i = 0; i < skillList.length; i++) {
      const [skillIdA, nodeIdA] = skillList[i];
      const skillA = skills.find((s) => s.id === skillIdA);
      for (let j = i + 1; j < skillList.length; j++) {
        const [skillIdB, nodeIdB] = skillList[j];
        const skillB = skills.find((s) => s.id === skillIdB);

        if (skillA && skillB && skillA.domain === skillB.domain) {
          // Check for shared projects
          const sharedProjects = skillA.projectLinks.filter((a) =>
            skillB.projectLinks.some((b) => b.projectId === a.projectId)
          );

          const strength =
            sharedProjects.length > 0
              ? Math.min(0.3 + sharedProjects.length * 0.2, 0.9)
              : 0.2;

          await prisma.graphEdge.create({
            data: {
              userId,
              sourceId: nodeIdA,
              targetId: nodeIdB,
              type: "builds_on",
              strength,
            },
          });
        }
      }
    }

    // Count results
    const [nodeCount, edgeCount] = await Promise.all([
      prisma.graphNode.count({ where: { userId } }),
      prisma.graphEdge.count({ where: { userId } }),
    ]);

    return NextResponse.json({
      success: true,
      summary: {
        nodes: nodeCount,
        edges: edgeCount,
        skills: skills.length,
        projects: projects.length,
        certifications: certifications.length,
      },
    });
  } catch (error) {
    console.error("Graph rebuild error:", error);
    return NextResponse.json(
      {
        error: "Failed to rebuild graph",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
