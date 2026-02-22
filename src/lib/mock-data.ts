// Mock data for development — will be replaced with real API data in Phase 4
import type { KnowledgeGraph, GraphNode, GraphEdge, Skill, Project, AnalyticsData } from "@/types";

export const MOCK_NODES: GraphNode[] = [
  // Student
  { id: "student-1", label: "You", type: "student", weight: 1, domain: "general", color: "#8b5cf6" },

  // Skills
  { id: "skill-react", label: "React", type: "skill", weight: 0.9, domain: "frontend", color: "#60a5fa" },
  { id: "skill-ts", label: "TypeScript", type: "skill", weight: 0.85, domain: "frontend", color: "#3178c6" },
  { id: "skill-nextjs", label: "Next.js", type: "skill", weight: 0.8, domain: "frontend", color: "#60a5fa" },
  { id: "skill-node", label: "Node.js", type: "skill", weight: 0.75, domain: "backend", color: "#4ade80" },
  { id: "skill-python", label: "Python", type: "skill", weight: 0.7, domain: "backend", color: "#4ade80" },
  { id: "skill-postgres", label: "PostgreSQL", type: "skill", weight: 0.6, domain: "database", color: "#facc15" },
  { id: "skill-docker", label: "Docker", type: "skill", weight: 0.5, domain: "devops", color: "#fb923c" },
  { id: "skill-graphql", label: "GraphQL", type: "skill", weight: 0.55, domain: "backend", color: "#4ade80" },
  { id: "skill-tailwind", label: "Tailwind CSS", type: "skill", weight: 0.65, domain: "frontend", color: "#60a5fa" },
  { id: "skill-ml", label: "Machine Learning", type: "skill", weight: 0.4, domain: "ai_ml", color: "#f472b6" },
  { id: "skill-git", label: "Git", type: "skill", weight: 0.7, domain: "devops", color: "#fb923c" },
  { id: "skill-css", label: "CSS", type: "skill", weight: 0.75, domain: "frontend", color: "#60a5fa" },
  { id: "skill-html", label: "HTML", type: "skill", weight: 0.8, domain: "frontend", color: "#60a5fa" },

  // Projects
  { id: "proj-portfolio", label: "Portfolio Site", type: "project", weight: 0.6, domain: "frontend", color: "#10b981" },
  { id: "proj-api", label: "REST API Server", type: "project", weight: 0.55, domain: "backend", color: "#10b981" },
  { id: "proj-ml-model", label: "ML Classifier", type: "project", weight: 0.45, domain: "ai_ml", color: "#10b981" },
  { id: "proj-ecommerce", label: "E-commerce App", type: "project", weight: 0.7, domain: "frontend", color: "#10b981" },

  // Certifications
  { id: "cert-aws", label: "AWS Cloud Practitioner", type: "certification", weight: 0.5, domain: "cloud", color: "#f59e0b" },
  { id: "cert-meta", label: "Meta Frontend Dev", type: "certification", weight: 0.55, domain: "frontend", color: "#f59e0b" },

  // Concepts
  { id: "concept-rest", label: "REST APIs", type: "concept", weight: 0.4, domain: "backend", color: "#ec4899" },
  { id: "concept-spa", label: "SPA Architecture", type: "concept", weight: 0.35, domain: "frontend", color: "#ec4899" },
  { id: "concept-ci", label: "CI/CD", type: "concept", weight: 0.3, domain: "devops", color: "#ec4899" },
];

export const MOCK_EDGES: GraphEdge[] = [
  // Student connections
  { id: "e1", source: "student-1", target: "skill-react", type: "uses", strength: 0.9 },
  { id: "e2", source: "student-1", target: "skill-ts", type: "uses", strength: 0.85 },
  { id: "e3", source: "student-1", target: "skill-python", type: "uses", strength: 0.7 },
  { id: "e4", source: "student-1", target: "cert-aws", type: "certified_in", strength: 0.8 },
  { id: "e5", source: "student-1", target: "cert-meta", type: "certified_in", strength: 0.8 },

  // Skill dependencies
  { id: "e6", source: "skill-react", target: "skill-ts", type: "depends_on", strength: 0.8 },
  { id: "e7", source: "skill-nextjs", target: "skill-react", type: "builds_on", strength: 0.9 },
  { id: "e8", source: "skill-tailwind", target: "skill-css", type: "builds_on", strength: 0.7 },
  { id: "e9", source: "skill-graphql", target: "skill-node", type: "depends_on", strength: 0.6 },
  { id: "e10", source: "skill-react", target: "skill-html", type: "builds_on", strength: 0.5 },
  { id: "e11", source: "skill-react", target: "skill-css", type: "depends_on", strength: 0.5 },

  // Project → Skill
  { id: "e12", source: "proj-portfolio", target: "skill-react", type: "uses", strength: 0.9 },
  { id: "e13", source: "proj-portfolio", target: "skill-tailwind", type: "uses", strength: 0.8 },
  { id: "e14", source: "proj-portfolio", target: "skill-nextjs", type: "uses", strength: 0.85 },
  { id: "e15", source: "proj-api", target: "skill-node", type: "uses", strength: 0.9 },
  { id: "e16", source: "proj-api", target: "skill-postgres", type: "uses", strength: 0.7 },
  { id: "e17", source: "proj-ml-model", target: "skill-python", type: "uses", strength: 0.95 },
  { id: "e18", source: "proj-ml-model", target: "skill-ml", type: "uses", strength: 0.9 },
  { id: "e19", source: "proj-ecommerce", target: "skill-react", type: "uses", strength: 0.8 },
  { id: "e20", source: "proj-ecommerce", target: "skill-ts", type: "uses", strength: 0.7 },
  { id: "e21", source: "proj-ecommerce", target: "skill-graphql", type: "uses", strength: 0.6 },
  { id: "e22", source: "proj-api", target: "skill-graphql", type: "uses", strength: 0.65 },

  // Certification → Skill
  { id: "e23", source: "cert-meta", target: "skill-react", type: "certified_in", strength: 0.9 },
  { id: "e24", source: "cert-meta", target: "skill-css", type: "certified_in", strength: 0.7 },
  { id: "e25", source: "cert-aws", target: "skill-docker", type: "related_to", strength: 0.5 },

  // Concept connections
  { id: "e26", source: "concept-rest", target: "skill-node", type: "related_to", strength: 0.7 },
  { id: "e27", source: "concept-spa", target: "skill-react", type: "related_to", strength: 0.8 },
  { id: "e28", source: "concept-ci", target: "skill-docker", type: "related_to", strength: 0.6 },
  { id: "e29", source: "concept-ci", target: "skill-git", type: "related_to", strength: 0.7 },
  { id: "e30", source: "proj-api", target: "concept-rest", type: "uses", strength: 0.85 },
];

export const MOCK_GRAPH: KnowledgeGraph = {
  nodes: MOCK_NODES,
  edges: MOCK_EDGES,
};

export const MOCK_SKILLS: Skill[] = [
  {
    id: "skill-react",
    name: "React",
    domain: "frontend",
    proficiency: 88,
    confidence: 0.95,
    firstSeen: new Date("2024-03-15"),
    lastSeen: new Date("2026-02-15"),
    projectCount: 3,
    certificationCount: 1,
    relatedSkills: ["TypeScript", "Next.js", "Tailwind CSS", "HTML", "CSS"],
    timeline: [
      { date: new Date("2024-03"), proficiency: 30, source: "github", sourceId: "proj-1" },
      { date: new Date("2024-06"), proficiency: 50, source: "github", sourceId: "proj-2" },
      { date: new Date("2024-09"), proficiency: 65, source: "certification", sourceId: "cert-meta" },
      { date: new Date("2025-01"), proficiency: 78, source: "github", sourceId: "proj-3" },
      { date: new Date("2025-06"), proficiency: 85, source: "github", sourceId: "proj-4" },
      { date: new Date("2026-02"), proficiency: 88, source: "github", sourceId: "proj-5" },
    ],
  },
  {
    id: "skill-ts",
    name: "TypeScript",
    domain: "frontend",
    proficiency: 82,
    confidence: 0.92,
    firstSeen: new Date("2024-05-01"),
    lastSeen: new Date("2026-02-10"),
    projectCount: 2,
    certificationCount: 0,
    relatedSkills: ["React", "Next.js", "Node.js"],
    timeline: [],
  },
  {
    id: "skill-python",
    name: "Python",
    domain: "backend",
    proficiency: 70,
    confidence: 0.88,
    firstSeen: new Date("2024-01-01"),
    lastSeen: new Date("2026-01-20"),
    projectCount: 2,
    certificationCount: 0,
    relatedSkills: ["Machine Learning"],
    timeline: [],
  },
  {
    id: "skill-node",
    name: "Node.js",
    domain: "backend",
    proficiency: 72,
    confidence: 0.85,
    firstSeen: new Date("2024-06-01"),
    lastSeen: new Date("2026-02-01"),
    projectCount: 2,
    certificationCount: 0,
    relatedSkills: ["GraphQL", "REST APIs", "TypeScript"],
    timeline: [],
  },
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: "proj-portfolio",
    name: "Portfolio Site",
    description: "Personal portfolio built with Next.js, React, and Tailwind CSS.",
    repositoryUrl: "https://github.com/user/portfolio",
    skills: ["React", "Next.js", "Tailwind CSS", "TypeScript"],
    concepts: ["SPA Architecture"],
    language: "TypeScript",
    lastUpdated: new Date("2026-02-10"),
    contributionCount: 45,
    source: "github",
  },
  {
    id: "proj-api",
    name: "REST API Server",
    description: "Backend API built with Node.js, Express, and PostgreSQL.",
    repositoryUrl: "https://github.com/user/api-server",
    skills: ["Node.js", "PostgreSQL", "GraphQL", "Docker"],
    concepts: ["REST APIs", "CI/CD"],
    language: "JavaScript",
    lastUpdated: new Date("2026-01-25"),
    contributionCount: 72,
    source: "github",
  },
  {
    id: "proj-ml-model",
    name: "ML Classifier",
    description: "Machine learning text classifier built with Python and scikit-learn.",
    repositoryUrl: "https://github.com/user/ml-classifier",
    skills: ["Python", "Machine Learning"],
    concepts: [],
    language: "Python",
    lastUpdated: new Date("2025-11-15"),
    contributionCount: 23,
    source: "github",
  },
  {
    id: "proj-ecommerce",
    name: "E-commerce App",
    description: "Full-stack e-commerce application with React, GraphQL, and Stripe.",
    repositoryUrl: "https://github.com/user/ecommerce",
    skills: ["React", "TypeScript", "GraphQL", "Node.js"],
    concepts: ["SPA Architecture"],
    language: "TypeScript",
    lastUpdated: new Date("2026-02-18"),
    contributionCount: 98,
    source: "github",
  },
];

export const MOCK_ANALYTICS: AnalyticsData = {
  skillGrowth: [
    { date: "2024 Q1", count: 4 },
    { date: "2024 Q2", count: 7 },
    { date: "2024 Q3", count: 9 },
    { date: "2024 Q4", count: 11 },
    { date: "2025 Q1", count: 12 },
    { date: "2025 Q2", count: 14 },
    { date: "2025 Q3", count: 15 },
    { date: "2025 Q4", count: 16 },
    { date: "2026 Q1", count: 18 },
  ],
  domainDistribution: [
    { domain: "Frontend", count: 5, percentage: 36 },
    { domain: "Backend", count: 4, percentage: 29 },
    { domain: "DevOps", count: 2, percentage: 14 },
    { domain: "AI / ML", count: 1, percentage: 7 },
    { domain: "Database", count: 1, percentage: 7 },
    { domain: "Cloud", count: 1, percentage: 7 },
  ],
  learningFrequency: [
    { week: "W1", hours: 12 },
    { week: "W2", hours: 8 },
    { week: "W3", hours: 15 },
    { week: "W4", hours: 10 },
    { week: "W5", hours: 18 },
    { week: "W6", hours: 14 },
    { week: "W7", hours: 9 },
    { week: "W8", hours: 16 },
  ],
  certificationMilestones: [
    { date: "2024-09", name: "Meta Frontend Developer" },
    { date: "2025-03", name: "AWS Cloud Practitioner" },
  ],
  topSkills: [
    { name: "React", proficiency: 88 },
    { name: "TypeScript", proficiency: 82 },
    { name: "HTML", proficiency: 80 },
    { name: "CSS", proficiency: 75 },
    { name: "Node.js", proficiency: 72 },
    { name: "Python", proficiency: 70 },
    { name: "Tailwind CSS", proficiency: 65 },
    { name: "PostgreSQL", proficiency: 60 },
    { name: "GraphQL", proficiency: 55 },
    { name: "Docker", proficiency: 50 },
  ],
};
