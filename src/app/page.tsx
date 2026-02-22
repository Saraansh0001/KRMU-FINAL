"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  Github,
  FileText,
  Award,
  BarChart3,
  Network,
  Zap,
  Shield,
  Globe,
} from "lucide-react";
import { Button, Card } from "@/components/ui";
import {
  AnimatedSection,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/animations";

const GraphPreview3D = dynamic(
  () => import("@/components/3d/GraphPreview3D"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-gray-900/50 rounded-2xl animate-pulse" />
    ),
  }
);

const FEATURES = [
  {
    icon: Github,
    title: "GitHub Integration",
    description:
      "Automatically import repositories, languages, and contributions to map your coding skills.",
  },
  {
    icon: FileText,
    title: "Notion Sync",
    description:
      "Connect your Notion workspace to extract learning notes, documentation, and study materials.",
  },
  {
    icon: Award,
    title: "Certifications",
    description:
      "Upload professional certifications to validate and strengthen your skill profile.",
  },
  {
    icon: Network,
    title: "3D Knowledge Graph",
    description:
      "Visualize your skills, projects, and their relationships in an interactive 3D graph.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Progress",
    description:
      "Track skill growth over time with detailed analytics, trends, and performance insights.",
  },
  {
    icon: Zap,
    title: "AI Skill Extraction",
    description:
      "NLP-powered analysis automatically identifies and classifies skills from your content.",
  },
];

const BENEFITS = [
  {
    icon: Globe,
    title: "Multi-Platform Aggregation",
    description: "Connect GitHub, Notion, and certifications in one place.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Your data is encrypted and never shared without consent.",
  },
  {
    icon: Zap,
    title: "Real-Time Updates",
    description: "Graph updates automatically as you learn and build.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-mesh">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Network className="h-6 w-6 text-blue-400" />
            <span className="text-lg font-bold text-gradient">
              SkillGraph 3D
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log In
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <AnimatedSection>
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm">
                  <Zap className="h-3.5 w-3.5" />
                  AI-Powered Knowledge Mapping
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                  Visualize Your{" "}
                  <span className="text-gradient">Learning Journey</span> in 3D
                </h1>
                <p className="text-lg text-gray-400 max-w-lg">
                  Aggregate your GitHub repos, Notion notes, and certifications
                  to automatically generate an interactive 3D knowledge graph of
                  your skills and progression.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <Link href="/signup">
                    <Button size="lg">
                      Get Started Free
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="outline" size="lg">
                      Log In
                    </Button>
                  </Link>
                </div>
                {/* Social proof */}
                <div className="flex items-center gap-6 pt-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full bg-green-400" />
                    Free to get started
                  </span>
                  <span>No credit card required</span>
                </div>
              </div>
            </AnimatedSection>

            {/* 3D Graph Preview */}
            <AnimatedSection delay={0.3} direction="right">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-3xl blur-3xl" />
                <div className="relative rounded-3xl border border-gray-800/50 overflow-hidden bg-gray-950/50">
                  <GraphPreview3D className="w-full h-[400px] lg:h-[500px]" />
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 border-t border-gray-800/50">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Everything You Need to{" "}
              <span className="text-gradient">Map Your Skills</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              From data extraction to 3D visualization, SkillGraph 3D handles
              the entire pipeline automatically.
            </p>
          </AnimatedSection>

          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => (
              <StaggerItem key={feature.title}>
                <Card variant="glass" hover className="h-full">
                  <feature.icon className="h-10 w-10 text-blue-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 px-6 bg-gray-950/50 border-t border-gray-800/50">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Why <span className="text-gradient">SkillGraph 3D</span>?
            </h2>
          </AnimatedSection>

          <StaggerContainer className="grid md:grid-cols-3 gap-8">
            {BENEFITS.map((benefit) => (
              <StaggerItem key={benefit.title}>
                <div className="text-center space-y-4">
                  <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/20 flex items-center justify-center">
                    <benefit.icon className="h-7 w-7 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-semibold">{benefit.title}</h3>
                  <p className="text-gray-400 text-sm">
                    {benefit.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 border-t border-gray-800/50">
        <div className="max-w-3xl mx-auto text-center">
          <AnimatedSection>
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Ready to Visualize Your{" "}
              <span className="text-gradient">Knowledge Graph</span>?
            </h2>
            <p className="text-gray-400 mb-8">
              Connect your platforms and generate your personalized 3D skill map
              in minutes.
            </p>
            <Link href="/signup">
              <Button size="lg">
                Start Building Your Graph
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </AnimatedSection>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800/50 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-blue-400" />
            <span className="font-semibold text-gradient">SkillGraph 3D</span>
          </div>
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} SkillGraph 3D. All rights
            reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
