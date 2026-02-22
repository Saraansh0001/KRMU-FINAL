"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Github,
  FileText,
  Award,
  Rocket,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Network,
  Upload,
  ExternalLink,
} from "lucide-react";
import { Button, Card, Badge } from "@/components/ui";
import { AnimatedSection } from "@/components/ui/animations";
import { ONBOARDING_STEPS } from "@/lib/constants";
import { useOnboardingStore } from "@/store";

const STEP_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Github,
  FileText,
  Award,
  Rocket,
};

export default function OnboardingPage() {
  const router = useRouter();
  const { state, setStep, completeStep, setIntegration } = useOnboardingStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isConnecting, setIsConnecting] = useState(false);

  const steps = ONBOARDING_STEPS;
  const current = steps[currentIndex];

  const goNext = () => {
    completeStep(current.id);
    if (currentIndex < steps.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setStep(steps[currentIndex + 1].id);
    }
  };

  const goBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setStep(steps[currentIndex - 1].id);
    }
  };

  const handleConnect = async (platform: "github" | "notion") => {
    setIsConnecting(true);
    // TODO: Replace with actual OAuth/API connection in Phase 4
    // === STOP: API Integration Point ===
    // This is where we will integrate real GitHub/Notion OAuth
    await new Promise((r) => setTimeout(r, 2000));
    setIntegration(platform, true);
    setIsConnecting(false);
  };

  const handleLaunch = () => {
    router.push("/processing");
  };

  const renderStepContent = () => {
    switch (current.id) {
      case "github":
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50">
              <Github className="h-10 w-10 text-white" />
              <div className="flex-1">
                <h3 className="font-semibold">GitHub</h3>
                <p className="text-sm text-gray-400">
                  Import repositories, languages, and contributions
                </p>
              </div>
              {state.integrations.github ? (
                <Badge variant="success">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Button
                  size="sm"
                  onClick={() => handleConnect("github")}
                  isLoading={isConnecting}
                >
                  Connect
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            <div className="text-sm text-gray-500 space-y-2">
              <p>We will access:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                <li>Public and private repository metadata</li>
                <li>Language statistics per repository</li>
                <li>Commit history and contribution data</li>
                <li>README and documentation content</li>
              </ul>
            </div>
          </div>
        );

      case "notion":
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50">
              <FileText className="h-10 w-10 text-white" />
              <div className="flex-1">
                <h3 className="font-semibold">Notion</h3>
                <p className="text-sm text-gray-400">
                  Import notes, docs, and learning resources
                </p>
              </div>
              {state.integrations.notion ? (
                <Badge variant="success">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Button
                  size="sm"
                  onClick={() => handleConnect("notion")}
                  isLoading={isConnecting}
                >
                  Connect
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            <div className="text-sm text-gray-500 space-y-2">
              <p>We will access:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                <li>Page titles and content</li>
                <li>Database entries and properties</li>
                <li>Tags and categories</li>
              </ul>
            </div>
          </div>
        );

      case "certifications":
        return (
          <div className="space-y-6">
            <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center hover:border-gray-500 transition-colors">
              <Upload className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <h3 className="font-semibold mb-1">Upload Certifications</h3>
              <p className="text-sm text-gray-400 mb-4">
                Drag and drop files or click to browse
              </p>
              <Button variant="outline" size="sm">
                Choose Files
              </Button>
              <p className="text-xs text-gray-600 mt-3">
                Supports PDF, PNG, JPG (max 10MB each)
              </p>
            </div>
            <div className="text-sm text-gray-500">
              <p>You can also skip this step and add certifications later.</p>
            </div>
          </div>
        );

      case "review":
        return (
          <div className="space-y-6">
            <div className="space-y-3">
              {[
                {
                  label: "GitHub",
                  connected: state.integrations.github,
                  icon: Github,
                },
                {
                  label: "Notion",
                  connected: state.integrations.notion,
                  icon: FileText,
                },
                {
                  label: "Certifications",
                  connected: state.integrations.certifications,
                  icon: Award,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/30"
                >
                  <item.icon className="h-5 w-5 text-gray-400" />
                  <span className="flex-1 text-sm">{item.label}</span>
                  {item.connected ? (
                    <Badge variant="success">Connected</Badge>
                  ) : (
                    <Badge variant="warning">Skipped</Badge>
                  )}
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
              <p className="text-sm text-blue-300">
                Ready to generate your knowledge graph! We&apos;ll analyze your
                connected data and build your personalized 3D skill map.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-mesh bg-grid flex items-center justify-center px-6 py-12">
      <AnimatedSection className="w-full max-w-xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <Network className="h-6 w-6 text-blue-400" />
            <span className="font-bold text-gradient">SkillGraph 3D</span>
          </div>
          <h1 className="text-2xl font-bold">Set Up Your Profile</h1>
        </div>

        {/* Step Indicators */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((step, i) => (
            <React.Fragment key={step.id}>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  i < currentIndex
                    ? "bg-green-500 text-white"
                    : i === currentIndex
                    ? "bg-blue-500 text-white"
                    : "bg-gray-800 text-gray-500"
                }`}
              >
                {i < currentIndex ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  i + 1
                )}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`w-12 h-0.5 ${
                    i < currentIndex ? "bg-green-500" : "bg-gray-800"
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        <Card variant="glass">
          {/* Step Header */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold">{current.title}</h2>
            <p className="text-sm text-gray-400 mt-1">
              {current.description}
            </p>
          </div>

          {/* Step Content */}
          {renderStepContent()}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-800">
            <Button
              variant="ghost"
              onClick={goBack}
              disabled={currentIndex === 0}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            {currentIndex === steps.length - 1 ? (
              <Button onClick={handleLaunch}>
                <Rocket className="h-4 w-4" />
                Launch Graph Generation
              </Button>
            ) : (
              <Button onClick={goNext}>
                {current.id === "certifications" ? "Skip & Continue" : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </Card>
      </AnimatedSection>
    </div>
  );
}
