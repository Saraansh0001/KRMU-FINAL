// SkillGraph 3D – Core Type Definitions

// ============ User & Auth ============
export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============ Integration ============
export type IntegrationPlatform = "github" | "notion" | "certification";

export interface Integration {
  id: string;
  userId: string;
  platform: IntegrationPlatform;
  accessToken?: string;
  refreshToken?: string;
  status: "connected" | "disconnected" | "error";
  lastSynced?: Date;
  metadata?: Record<string, unknown>;
}

// ============ Graph Types ============
export type NodeType = "student" | "skill" | "project" | "certification" | "concept";

export type EdgeType =
  | "uses"
  | "builds_on"
  | "certified_in"
  | "learned_at"
  | "depends_on"
  | "related_to";

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  weight: number; // 0-1 scale for sizing
  domain?: string;
  color?: string;
  metadata?: Record<string, unknown>;
  position?: { x: number; y: number; z: number };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  strength: number; // 0-1 scale
  label?: string;
}

export interface KnowledgeGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// ============ Skill ============
export interface Skill {
  id: string;
  name: string;
  domain: string;
  proficiency: number; // 0-100
  confidence: number; // extraction confidence 0-1
  firstSeen: Date;
  lastSeen: Date;
  projectCount: number;
  certificationCount: number;
  relatedSkills: string[];
  timeline: SkillTimelineEntry[];
}

export interface SkillTimelineEntry {
  date: Date;
  proficiency: number;
  source: string;
  sourceId: string;
}

// ============ Project ============
export interface Project {
  id: string;
  name: string;
  description?: string;
  repositoryUrl?: string;
  skills: string[];
  concepts: string[];
  language?: string;
  lastUpdated: Date;
  contributionCount: number;
  source: IntegrationPlatform;
}

// ============ Certification ============
export interface Certification {
  id: string;
  name: string;
  issuer: string;
  dateEarned: Date;
  expirationDate?: Date;
  skills: string[];
  verificationUrl?: string;
}

// ============ Analytics ============
export interface AnalyticsData {
  skillGrowth: { date: string; count: number }[];
  domainDistribution: { domain: string; count: number; percentage: number }[];
  learningFrequency: { week: string; hours: number }[];
  certificationMilestones: { date: string; name: string }[];
  topSkills: { name: string; proficiency: number }[];
}

// ============ Processing ============
export type ProcessingStage =
  | "extracting_repos"
  | "extracting_notes"
  | "analyzing_skills"
  | "building_graph"
  | "complete"
  | "error";

export interface ProcessingStatus {
  stage: ProcessingStage;
  progress: number; // 0-100
  message: string;
  estimatedTime?: number; // seconds
  details?: Record<string, unknown>;
}

// ============ Onboarding ============
export type OnboardingStep = "github" | "notion" | "certifications" | "review";

export interface OnboardingState {
  currentStep: OnboardingStep;
  completedSteps: OnboardingStep[];
  integrations: {
    github: boolean;
    notion: boolean;
    certifications: boolean;
  };
}
