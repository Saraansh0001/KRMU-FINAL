// Application-wide constants and configuration

export const APP_NAME = "SkillGraph 3D";
export const APP_DESCRIPTION =
  "Intelligent Student Knowledge Graph System — Aggregate your learning data into an interactive 3D knowledge graph.";

// Skill domain taxonomy with colors
export const SKILL_DOMAINS: Record<string, { label: string; color: string; hex: string }> = {
  frontend: { label: "Frontend", color: "text-blue-400", hex: "#60a5fa" },
  backend: { label: "Backend", color: "text-green-400", hex: "#4ade80" },
  database: { label: "Database", color: "text-yellow-400", hex: "#facc15" },
  devops: { label: "DevOps", color: "text-orange-400", hex: "#fb923c" },
  mobile: { label: "Mobile", color: "text-purple-400", hex: "#c084fc" },
  ai_ml: { label: "AI / ML", color: "text-pink-400", hex: "#f472b6" },
  security: { label: "Security", color: "text-red-400", hex: "#f87171" },
  cloud: { label: "Cloud", color: "text-cyan-400", hex: "#22d3ee" },
  data: { label: "Data Science", color: "text-teal-400", hex: "#2dd4bf" },
  general: { label: "General", color: "text-gray-400", hex: "#9ca3af" },
};

// Graph node type colors
export const NODE_TYPE_COLORS: Record<string, string> = {
  student: "#8b5cf6",
  skill: "#3b82f6",
  project: "#10b981",
  certification: "#f59e0b",
  concept: "#ec4899",
};

// Navigation items
export const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Analytics", href: "/analytics", icon: "BarChart3" },
  { label: "Settings", href: "/settings", icon: "Settings" },
] as const;

// Onboarding steps config
export const ONBOARDING_STEPS = [
  {
    id: "github" as const,
    title: "Connect GitHub",
    description: "Import your repositories, contributions, and coding activity.",
    icon: "Github",
  },
  {
    id: "notion" as const,
    title: "Connect Notion",
    description: "Import your notes, documentation, and learning resources.",
    icon: "FileText",
  },
  {
    id: "certifications" as const,
    title: "Upload Certifications",
    description: "Add your professional certifications and credentials.",
    icon: "Award",
  },
  {
    id: "review" as const,
    title: "Review & Launch",
    description: "Review your connected accounts and start graph generation.",
    icon: "Rocket",
  },
];

// Processing stages config
export const PROCESSING_STAGES = [
  { id: "extracting_repos", label: "Extracting Repositories", icon: "GitBranch" },
  { id: "extracting_notes", label: "Extracting Notes", icon: "FileText" },
  { id: "analyzing_skills", label: "Analyzing Skills", icon: "Brain" },
  { id: "building_graph", label: "Building Knowledge Graph", icon: "Network" },
  { id: "complete", label: "Complete", icon: "CheckCircle" },
] as const;
