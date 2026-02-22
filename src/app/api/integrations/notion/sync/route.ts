// POST /api/integrations/notion/sync — Sync Notion data and extract skills
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db/prisma";
import { syncNotionData } from "@/lib/api/notion";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  // Get the Notion integration token
  const integration = await prisma.integration.findUnique({
    where: {
      userId_platform: { userId, platform: "notion" },
    },
  });

  // Use stored token OR env variable API key as fallback
  const token = integration?.accessToken || process.env.NOTION_API_KEY;

  if (!token) {
    return NextResponse.json(
      {
        error:
          "Notion not connected. Please provide a Notion API key or connect via OAuth.",
      },
      { status: 400 }
    );
  }

  try {
    // Sync data from Notion
    const syncResult = await syncNotionData(token);

    // Save/update projects from Notion pages (only substantial pages)
    const substantialPages = syncResult.pages.filter(
      (p) => p.content.length > 50
    );

    for (const page of substantialPages) {
      await prisma.project.upsert({
        where: {
          userId_sourceId_source: {
            userId,
            sourceId: page.id,
            source: "notion",
          },
        },
        update: {
          name: page.title,
          description: page.content.substring(0, 500),
          lastUpdated: new Date(page.lastEdited),
        },
        create: {
          userId,
          name: page.title,
          description: page.content.substring(0, 500),
          source: "notion",
          sourceId: page.id,
          lastUpdated: new Date(page.lastEdited),
          contributionCount: 1,
        },
      });
    }

    // Save/update skills extracted from Notion
    for (const extractedSkill of syncResult.skills) {
      const existingSkill = await prisma.skill.findUnique({
        where: { userId_name: { userId, name: extractedSkill.name } },
      });

      if (existingSkill) {
        // Merge: take the higher proficiency, combine confidence
        const mergedProficiency = Math.max(
          existingSkill.proficiency,
          extractedSkill.proficiency
        );
        const mergedConfidence = Math.min(
          (existingSkill.confidence + extractedSkill.confidence) / 2 + 0.1,
          1
        );

        await prisma.skill.update({
          where: { id: existingSkill.id },
          data: {
            proficiency: mergedProficiency,
            confidence: mergedConfidence,
            lastSeen: new Date(),
          },
        });

        // Add timeline entry
        await prisma.skillTimeline.create({
          data: {
            skillId: existingSkill.id,
            date: new Date(),
            proficiency: mergedProficiency,
            source: "notion",
            sourceId: `notion-sync-${Date.now()}`,
          },
        });
      } else {
        // Create new skill
        const skill = await prisma.skill.create({
          data: {
            userId,
            name: extractedSkill.name,
            domain: extractedSkill.domain,
            proficiency: extractedSkill.proficiency,
            confidence: extractedSkill.confidence,
            firstSeen: new Date(),
            lastSeen: new Date(),
          },
        });

        await prisma.skillTimeline.create({
          data: {
            skillId: skill.id,
            date: new Date(),
            proficiency: extractedSkill.proficiency,
            source: "notion",
            sourceId: `notion-sync-${Date.now()}`,
          },
        });
      }
    }

    // Update integration status
    await prisma.integration.upsert({
      where: { userId_platform: { userId, platform: "notion" } },
      update: {
        status: "connected",
        lastSynced: new Date(),
        accessToken: token,
        metadata: JSON.stringify({
          pageCount: syncResult.pages.length,
          databaseCount: syncResult.databases.length,
          skillCount: syncResult.skills.length,
        }),
      },
      create: {
        userId,
        platform: "notion",
        status: "connected",
        accessToken: token,
        lastSynced: new Date(),
        metadata: JSON.stringify({
          pageCount: syncResult.pages.length,
          databaseCount: syncResult.databases.length,
          skillCount: syncResult.skills.length,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      summary: {
        pagesScanned: syncResult.pages.length,
        databasesFound: syncResult.databases.length,
        projectsImported: substantialPages.length,
        skillsExtracted: syncResult.skills.length,
        skills: syncResult.skills.slice(0, 20).map((s) => ({
          name: s.name,
          proficiency: s.proficiency,
          domain: s.domain,
        })),
      },
    });
  } catch (error) {
    console.error("Notion sync error:", error);

    // Update integration status to error
    await prisma.integration.upsert({
      where: { userId_platform: { userId, platform: "notion" } },
      update: { status: "error" },
      create: {
        userId,
        platform: "notion",
        status: "error",
      },
    });

    return NextResponse.json(
      {
        error: "Failed to sync Notion data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
