// Zustand store for global application state
import { create } from "zustand";
import type {
  KnowledgeGraph,
  ProcessingStatus,
  OnboardingState,
  GraphNode,
  User,
} from "@/types";

// ============ Auth Store ============
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) =>
    set({ user, isAuthenticated: !!user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));

// ============ Graph Store ============
interface GraphState {
  graph: KnowledgeGraph;
  selectedNode: GraphNode | null;
  hoveredNode: GraphNode | null;
  filters: {
    domains: string[];
    nodeTypes: string[];
    searchQuery: string;
    timeRange?: { start: Date; end: Date };
  };
  setGraph: (graph: KnowledgeGraph) => void;
  selectNode: (node: GraphNode | null) => void;
  setHoveredNode: (node: GraphNode | null) => void;
  setFilters: (filters: Partial<GraphState["filters"]>) => void;
  resetFilters: () => void;
}

const defaultFilters = {
  domains: [],
  nodeTypes: [],
  searchQuery: "",
};

export const useGraphStore = create<GraphState>((set) => ({
  graph: { nodes: [], edges: [] },
  selectedNode: null,
  hoveredNode: null,
  filters: defaultFilters,
  setGraph: (graph) => set({ graph }),
  selectNode: (selectedNode) => set({ selectedNode }),
  setHoveredNode: (hoveredNode) => set({ hoveredNode }),
  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),
  resetFilters: () => set({ filters: defaultFilters }),
}));

// ============ Processing Store ============
interface ProcessingState {
  status: ProcessingStatus | null;
  isProcessing: boolean;
  setStatus: (status: ProcessingStatus | null) => void;
  startProcessing: () => void;
  stopProcessing: () => void;
}

export const useProcessingStore = create<ProcessingState>((set) => ({
  status: null,
  isProcessing: false,
  setStatus: (status) => set({ status }),
  startProcessing: () => set({ isProcessing: true }),
  stopProcessing: () => set({ isProcessing: false, status: null }),
}));

// ============ Onboarding Store ============
interface OnboardingStoreState {
  state: OnboardingState;
  setStep: (step: OnboardingState["currentStep"]) => void;
  completeStep: (step: OnboardingState["currentStep"]) => void;
  setIntegration: (
    platform: keyof OnboardingState["integrations"],
    connected: boolean
  ) => void;
  reset: () => void;
}

const defaultOnboarding: OnboardingState = {
  currentStep: "github",
  completedSteps: [],
  integrations: { github: false, notion: false, certifications: false },
};

export const useOnboardingStore = create<OnboardingStoreState>((set) => ({
  state: defaultOnboarding,
  setStep: (currentStep) =>
    set((s) => ({ state: { ...s.state, currentStep } })),
  completeStep: (step) =>
    set((s) => ({
      state: {
        ...s.state,
        completedSteps: [...new Set([...s.state.completedSteps, step])],
      },
    })),
  setIntegration: (platform, connected) =>
    set((s) => ({
      state: {
        ...s.state,
        integrations: { ...s.state.integrations, [platform]: connected },
      },
    })),
  reset: () => set({ state: defaultOnboarding }),
}));
