"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Network,
  GitBranch,
  FileText,
  Brain,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { Card, ProgressBar } from "@/components/ui";
import { AnimatedSection } from "@/components/ui/animations";
import { PROCESSING_STAGES } from "@/lib/constants";
import type { ProcessingStage } from "@/types";

const STAGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  GitBranch,
  FileText,
  Brain,
  Network,
  CheckCircle,
};

export default function ProcessingPage() {
  const router = useRouter();
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [stageProgress, setStageProgress] = useState<Record<string, number>>({});

  useEffect(() => {
    // Simulate processing stages
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.random() * 3 + 1;

        // Update stage based on overall progress
        if (next > 20 && currentStageIndex === 0) setCurrentStageIndex(1);
        if (next > 45 && currentStageIndex === 1) setCurrentStageIndex(2);
        if (next > 70 && currentStageIndex === 2) setCurrentStageIndex(3);

        // When complete
        if (next >= 100) {
          clearInterval(interval);
          setCurrentStageIndex(4);
          setTimeout(() => router.push("/dashboard"), 2000);
          return 100;
        }
        return next;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [currentStageIndex, router]);

  // Update per-stage progress
  useEffect(() => {
    const stageId = PROCESSING_STAGES[currentStageIndex]?.id;
    if (stageId) {
      setStageProgress((prev) => ({ ...prev, [stageId]: 100 }));
    }
    // Mark previous stages as complete
    PROCESSING_STAGES.forEach((stage, i) => {
      if (i < currentStageIndex) {
        setStageProgress((prev) => ({ ...prev, [stage.id]: 100 }));
      }
    });
  }, [currentStageIndex]);

  const estimatedTime = Math.max(0, Math.round((100 - progress) * 0.3));

  return (
    <div className="min-h-screen bg-mesh bg-grid flex items-center justify-center px-6 py-12">
      <AnimatedSection className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <Network className="h-6 w-6 text-blue-400" />
            <span className="font-bold text-gradient">SkillGraph 3D</span>
          </div>
          <h1 className="text-2xl font-bold">Building Your Knowledge Graph</h1>
          <p className="text-gray-400 mt-1">
            Analyzing your data and generating your personalized graph
          </p>
        </div>

        <Card variant="glass" className="space-y-6">
          {/* Overall Progress */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Overall Progress</span>
              <span className="text-gray-300 font-medium">
                {Math.round(progress)}%
              </span>
            </div>
            <ProgressBar value={progress} size="lg" />
            {progress < 100 && (
              <p className="text-xs text-gray-500 mt-2">
                Estimated time remaining: ~{estimatedTime}s
              </p>
            )}
          </div>

          {/* Stage List */}
          <div className="space-y-3">
            {PROCESSING_STAGES.map((stage, i) => {
              const Icon = STAGE_ICONS[stage.icon] || Network;
              const isActive = i === currentStageIndex;
              const isComplete = i < currentStageIndex || progress >= 100;

              return (
                <div
                  key={stage.id}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                    isActive
                      ? "bg-blue-500/10 border border-blue-500/20"
                      : isComplete
                      ? "bg-green-500/5 border border-green-500/10"
                      : "bg-gray-800/20 border border-transparent"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isComplete
                        ? "bg-green-500/20"
                        : isActive
                        ? "bg-blue-500/20"
                        : "bg-gray-800/50"
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircle className="h-4 w-4 text-green-400" />
                    ) : isActive ? (
                      <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />
                    ) : (
                      <Icon className="h-4 w-4 text-gray-600" />
                    )}
                  </div>
                  <span
                    className={`text-sm flex-1 ${
                      isComplete
                        ? "text-green-300"
                        : isActive
                        ? "text-blue-300"
                        : "text-gray-600"
                    }`}
                  >
                    {stage.label}
                  </span>
                  {isComplete && (
                    <span className="text-xs text-green-500">Done</span>
                  )}
                  {isActive && (
                    <span className="text-xs text-blue-400">Processing...</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Completion message */}
          {progress >= 100 && (
            <div className="text-center p-4 rounded-xl bg-green-500/10 border border-green-500/20">
              <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-2" />
              <p className="text-green-300 font-medium">
                Graph generation complete!
              </p>
              <p className="text-sm text-gray-400 mt-1">
                Redirecting to your dashboard...
              </p>
            </div>
          )}
        </Card>

        <p className="text-center text-xs text-gray-600 mt-4">
          Processing continues in the background — you can close this page.
        </p>
      </AnimatedSection>
    </div>
  );
}
