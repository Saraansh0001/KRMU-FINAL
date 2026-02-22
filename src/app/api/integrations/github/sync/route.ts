// POST /api/integrations/github/sync — Sync GitHub data and extract skills
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db/prisma";
import { syncGitHubData } from "@/lib/api/github";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  // Get the GitHub integration token
  const integration = await prisma.integration.findUnique({
    where: {
      userId_platform: { userId, platform: "github" },
    },
  });

  // Use stored token OR env variable personal access token as fallback
  const token =
    integration?.accessToken || process.env.GITHUB_ACCESS_TOKEN;

  if (!token) {
    return NextResponse.json(
      {
        error:
          "GitHub not connected. Please sign in with GitHub or provide an access token.",
      },
      { status: 400 }
    );
  }

  try {
    // Sync data from GitHub
    const syncResult = await syncGitHubData(token);

    // Save/update projects from repos
    for (const { repo, languages } of syncResult.repos) {
      const project = await prisma.project.upsert({
        where: {
          userId_sourceId_source: {
            userId,
            sourceId: String(repo.id),
            source: "github",
          },
        },
        update: {
          name: repo.name,
          description: repo.description,
          repositoryUrl: repo.html_url,
          language: repo.language,
          lastUpdated: new Date(repo.pushed_at || repo.updated_at),
          contributionCount: repo.stargazers_count + repo.forks_count,
        },
        create: {
          userId,
          name: repo.name,
          description: repo.description,
          repositoryUrl: repo.html_url,
          language: repo.language,
          lastUpdated: new Date(repo.pushed_at || repo.updated_at),
          contributionCount: repo.stargazers_count + repo.forks_count,
          source: "github",
          sourceId: String(repo.id),
        },
      });

      // Link project to extracted skill languages
      for (const lang of Object.keys(languages)) {
        const skill = await prisma.skill.findUnique({
          where: { userId_name: { userId, name: lang } },
        });
        if (skill) {
          await prisma.projectSkill.upsert({
            where: {
              projectId_skillId: {
                projectId: project.id,
                skillId: skill.id,
              },
            },
            update: {},
            create: { projectId: project.id, skillId: skill.id },
          });
        }
      }
    }

    // Save/update skills
    for (const extractedSkill of syncResult.skills) {
      await prisma.skill.upsert({
        where: { userId_name: { userId, name: extractedSkill.name } },
        update: {
          domain: extractedSkill.domain,
          proficiency: extractedSkill.proficiency,
          confidence: extractedSkill.confidence,
          lastSeen: new Date(),
          projectCount: extractedSkill.projectCount,
        },
        create: {
          userId,
          name: extractedSkill.name,
          domain: extractedSkill.domain,
          proficiency: extractedSkill.proficiency,
          confidence: extractedSkill.confidence,
          projectCount: extractedSkill.projectCount,
          firstSeen: new Date(),
          lastSeen: new Date(),
        },
      });

      // Add timeline entry
      await prisma.skillTimeline.create({
        data: {
          skillId: (
            await prisma.skill.findUnique({
              where: { userId_name: { userId, name: extractedSkill.name } },
            })
          )!.id,
          date: new Date(),
          proficiency: extractedSkill.proficiency,
          source: "github",
          sourceId: `github-sync-${Date.now()}`,
        },
      });
    }

    // Update integration status
    await prisma.integration.upsert({
      where: { userId_platform: { userId, platform: "github" } },
      update: {
        status: "connected",
        lastSynced: new Date(),
        accessToken: token,
        metadata: JSON.stringify({
          username: syncResult.user.login,
          repoCount: syncResult.repos.length,
          skillCount: syncResult.skills.length,
        }),
      },
      create: {
        userId,
        platform: "github",
        status: "connected",
        accessToken: token,
        lastSynced: new Date(),
        metadata: JSON.stringify({
          username: syncResult.user.login,
          repoCount: syncResult.repos.length,
          skillCount: syncResult.skills.length,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      summary: {
        username: syncResult.user.login,
        reposImported: syncResult.repos.length,
        skillsExtracted: syncResult.skills.length,
        skills: syncResult.skills.slice(0, 20).map((s) => ({
          name: s.name,
          proficiency: s.proficiency,
          domain: s.domain,
        })),
      },
    });
  } catch (error) {
    console.error("GitHub sync error:", error);

    // Update integration status to error
    await prisma.integration.upsert({
      where: { userId_platform: { userId, platform: "github" } },
      update: { status: "error" },
      create: {
        userId,
        platform: "github",
        status: "error",
      },
    });

    return NextResponse.json(
      {
        error: "Failed to sync GitHub data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
