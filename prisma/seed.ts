import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({});

async function main() {
  console.log("🌱 Seeding database...\n");

  // ============ Demo User ============
  const demoPassword = await bcrypt.hash("Demo1234", 12);
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@skillgraph.dev" },
    update: {},
    create: {
      name: "Demo Student",
      email: "demo@skillgraph.dev",
      password: demoPassword,
      image: null,
    },
  });
  console.log(`✓ Created demo user: ${demoUser.email} (id: ${demoUser.id})`);

  // ============ Skills ============
  const skillsData = [
    { name: "React", domain: "frontend", proficiency: 85, confidence: 0.92 },
    { name: "TypeScript", domain: "frontend", proficiency: 80, confidence: 0.95 },
    { name: "Next.js", domain: "frontend", proficiency: 75, confidence: 0.88 },
    { name: "Node.js", domain: "backend", proficiency: 70, confidence: 0.85 },
    { name: "Python", domain: "backend", proficiency: 65, confidence: 0.82 },
    { name: "PostgreSQL", domain: "database", proficiency: 60, confidence: 0.78 },
    { name: "GraphQL", domain: "backend", proficiency: 55, confidence: 0.75 },
    { name: "Docker", domain: "devops", proficiency: 50, confidence: 0.70 },
    { name: "AWS", domain: "cloud", proficiency: 45, confidence: 0.65 },
    { name: "TensorFlow", domain: "data", proficiency: 40, confidence: 0.60 },
    { name: "Tailwind CSS", domain: "frontend", proficiency: 78, confidence: 0.90 },
    { name: "Three.js", domain: "frontend", proficiency: 35, confidence: 0.55 },
    { name: "Git", domain: "devops", proficiency: 88, confidence: 0.97 },
    { name: "REST APIs", domain: "backend", proficiency: 82, confidence: 0.93 },
    { name: "MongoDB", domain: "database", proficiency: 50, confidence: 0.72 },
  ];

  const skills: Record<string, string> = {}; // name -> id
  for (const s of skillsData) {
    const skill = await prisma.skill.upsert({
      where: { userId_name: { userId: demoUser.id, name: s.name } },
      update: { proficiency: s.proficiency, confidence: s.confidence },
      create: {
        userId: demoUser.id,
        name: s.name,
        domain: s.domain,
        proficiency: s.proficiency,
        confidence: s.confidence,
      },
    });
    skills[s.name] = skill.id;
  }
  console.log(`✓ Created ${skillsData.length} skills`);

  // ============ Projects ============
  const projectsData = [
    {
      name: "SkillGraph 3D",
      description: "Interactive 3D knowledge graph visualization for student portfolios",
      repositoryUrl: "https://github.com/demo/skillgraph-3d",
      language: "TypeScript",
      contributionCount: 145,
      source: "github",
      sourceId: "repo_001",
      skills: ["React", "TypeScript", "Next.js", "Three.js", "Tailwind CSS"],
    },
    {
      name: "API Gateway",
      description: "Microservices API gateway with authentication and rate limiting",
      repositoryUrl: "https://github.com/demo/api-gateway",
      language: "TypeScript",
      contributionCount: 89,
      source: "github",
      sourceId: "repo_002",
      skills: ["Node.js", "TypeScript", "Docker", "REST APIs", "PostgreSQL"],
    },
    {
      name: "ML Pipeline",
      description: "Automated machine learning pipeline for data analysis",
      repositoryUrl: "https://github.com/demo/ml-pipeline",
      language: "Python",
      contributionCount: 62,
      source: "github",
      sourceId: "repo_003",
      skills: ["Python", "TensorFlow", "Docker", "AWS"],
    },
    {
      name: "E-Commerce Platform",
      description: "Full-stack e-commerce platform with real-time inventory",
      repositoryUrl: "https://github.com/demo/ecommerce",
      language: "TypeScript",
      contributionCount: 210,
      source: "github",
      sourceId: "repo_004",
      skills: ["React", "Node.js", "GraphQL", "MongoDB", "Tailwind CSS"],
    },
  ];

  const projects: Record<string, string> = {}; // name -> id
  for (const p of projectsData) {
    const project = await prisma.project.upsert({
      where: {
        userId_sourceId_source: {
          userId: demoUser.id,
          sourceId: p.sourceId,
          source: p.source,
        },
      },
      update: {},
      create: {
        userId: demoUser.id,
        name: p.name,
        description: p.description,
        repositoryUrl: p.repositoryUrl,
        language: p.language,
        contributionCount: p.contributionCount,
        source: p.source,
        sourceId: p.sourceId,
      },
    });
    projects[p.name] = project.id;

    // Link project to skills
    for (const skillName of p.skills) {
      if (skills[skillName]) {
        await prisma.projectSkill.upsert({
          where: {
            projectId_skillId: {
              projectId: project.id,
              skillId: skills[skillName],
            },
          },
          update: {},
          create: {
            projectId: project.id,
            skillId: skills[skillName],
          },
        });
      }
    }
  }
  console.log(`✓ Created ${projectsData.length} projects with skill links`);

  // ============ Certifications ============
  const certsData = [
    {
      name: "AWS Solutions Architect",
      issuer: "Amazon Web Services",
      dateEarned: new Date("2025-06-15"),
      skills: ["AWS", "Docker"],
    },
    {
      name: "Google TensorFlow Developer",
      issuer: "Google",
      dateEarned: new Date("2025-03-20"),
      skills: ["TensorFlow", "Python"],
    },
    {
      name: "Meta Front-End Developer",
      issuer: "Meta (Coursera)",
      dateEarned: new Date("2024-11-10"),
      skills: ["React", "TypeScript", "REST APIs"],
    },
  ];

  const certs: Record<string, string> = {};
  for (const c of certsData) {
    const cert = await prisma.certification.create({
      data: {
        userId: demoUser.id,
        name: c.name,
        issuer: c.issuer,
        dateEarned: c.dateEarned,
      },
    });
    certs[c.name] = cert.id;

    for (const skillName of c.skills) {
      if (skills[skillName]) {
        await prisma.certificationSkill.upsert({
          where: {
            certificationId_skillId: {
              certificationId: cert.id,
              skillId: skills[skillName],
            },
          },
          update: {},
          create: {
            certificationId: cert.id,
            skillId: skills[skillName],
          },
        });
      }
    }
  }
  console.log(`✓ Created ${certsData.length} certifications with skill links`);

  // ============ Knowledge Graph Nodes ============
  // Student node
  const studentNode = await prisma.graphNode.create({
    data: {
      userId: demoUser.id,
      label: demoUser.name,
      type: "student",
      weight: 1.0,
      domain: null,
      color: "#3b82f6",
      posX: 0,
      posY: 0,
      posZ: 0,
    },
  });

  // Skill nodes
  const skillNodes: Record<string, string> = {};
  for (const s of skillsData) {
    const n = await prisma.graphNode.create({
      data: {
        userId: demoUser.id,
        label: s.name,
        type: "skill",
        weight: s.proficiency / 100,
        domain: s.domain,
        color: domainColor(s.domain),
        skillId: skills[s.name],
      },
    });
    skillNodes[s.name] = n.id;
  }

  // Project nodes
  const projectNodes: Record<string, string> = {};
  for (const p of projectsData) {
    const n = await prisma.graphNode.create({
      data: {
        userId: demoUser.id,
        label: p.name,
        type: "project",
        weight: 0.7,
        domain: null,
        color: "#10b981",
        projectId: projects[p.name],
      },
    });
    projectNodes[p.name] = n.id;
  }

  // Certification nodes
  const certNodes: Record<string, string> = {};
  for (const c of certsData) {
    const n = await prisma.graphNode.create({
      data: {
        userId: demoUser.id,
        label: c.name,
        type: "certification",
        weight: 0.6,
        domain: null,
        color: "#f59e0b",
        certId: certs[c.name],
      },
    });
    certNodes[c.name] = n.id;
  }
  console.log(
    `✓ Created ${1 + skillsData.length + projectsData.length + certsData.length} graph nodes`
  );

  // ============ Knowledge Graph Edges ============
  let edgeCount = 0;

  // Student -> Skill edges
  for (const s of skillsData) {
    await prisma.graphEdge.create({
      data: {
        userId: demoUser.id,
        sourceId: studentNode.id,
        targetId: skillNodes[s.name],
        type: "uses",
        strength: s.proficiency / 100,
      },
    });
    edgeCount++;
  }

  // Project -> Skill edges
  for (const p of projectsData) {
    for (const skillName of p.skills) {
      if (skillNodes[skillName] && projectNodes[p.name]) {
        await prisma.graphEdge.create({
          data: {
            userId: demoUser.id,
            sourceId: projectNodes[p.name],
            targetId: skillNodes[skillName],
            type: "uses",
            strength: 0.7,
          },
        });
        edgeCount++;
      }
    }
  }

  // Certification -> Skill edges
  for (const c of certsData) {
    for (const skillName of c.skills) {
      if (skillNodes[skillName] && certNodes[c.name]) {
        await prisma.graphEdge.create({
          data: {
            userId: demoUser.id,
            sourceId: certNodes[c.name],
            targetId: skillNodes[skillName],
            type: "certified_in",
            strength: 0.8,
          },
        });
        edgeCount++;
      }
    }
  }

  // Some skill -> skill "builds_on" edges
  const buildsOn: [string, string][] = [
    ["React", "TypeScript"],
    ["Next.js", "React"],
    ["Three.js", "React"],
    ["Tailwind CSS", "React"],
    ["Node.js", "TypeScript"],
    ["GraphQL", "Node.js"],
    ["REST APIs", "Node.js"],
    ["PostgreSQL", "Node.js"],
    ["MongoDB", "Node.js"],
    ["TensorFlow", "Python"],
    ["Docker", "AWS"],
  ];

  for (const [from, to] of buildsOn) {
    if (skillNodes[from] && skillNodes[to]) {
      await prisma.graphEdge.create({
        data: {
          userId: demoUser.id,
          sourceId: skillNodes[from],
          targetId: skillNodes[to],
          type: "builds_on",
          strength: 0.6,
        },
      });
      edgeCount++;
    }
  }

  console.log(`✓ Created ${edgeCount} graph edges`);
  console.log("\n🎉 Seed complete!");
}

function domainColor(domain: string): string {
  const colors: Record<string, string> = {
    frontend: "#3b82f6",
    backend: "#8b5cf6",
    database: "#06b6d4",
    devops: "#f97316",
    cloud: "#ec4899",
    data: "#14b8a6",
    mobile: "#6366f1",
    security: "#ef4444",
  };
  return colors[domain] || "#6b7280";
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
