"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  TrendingUp,
  Folder,
  Award,
  Calendar,
  Network,
  ExternalLink,
} from "lucide-react";
import { Button, Card, Badge, ProgressBar } from "@/components/ui";
import { MOCK_SKILLS, MOCK_GRAPH } from "@/lib/mock-data";
import { SKILL_DOMAINS } from "@/lib/constants";

export default function SkillDetailPage() {
  const params = useParams();
  const skillId = params.id as string;

  // Find skill data (mock for now)
  const skill = MOCK_SKILLS.find((s) => s.id === skillId);
  const graphNode = MOCK_GRAPH.nodes.find((n) => n.id === skillId);

  // Get connected edges and nodes
  const connections = MOCK_GRAPH.edges
    .filter((e) => e.source === skillId || e.target === skillId)
    .map((edge) => {
      const connectedId = edge.source === skillId ? edge.target : edge.source;
      const node = MOCK_GRAPH.nodes.find((n) => n.id === connectedId);
      return { edge, node };
    })
    .filter((c) => c.node);

  const relatedProjects = connections.filter((c) => c.node!.type === "project");
  const relatedCerts = connections.filter(
    (c) => c.node!.type === "certification"
  );
  const relatedSkills = connections.filter((c) => c.node!.type === "skill");

  if (!skill && !graphNode) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400">Skill not found</p>
        <Link href="/dashboard">
          <Button variant="ghost" className="mt-4">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const name = skill?.name || graphNode?.label || "Unknown Skill";
  const domain = skill?.domain || graphNode?.domain || "general";
  const proficiency = skill?.proficiency || (graphNode?.weight || 0) * 100;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back Button */}
      <Link href="/dashboard">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4" />
          Back to Graph
        </Button>
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{name}</h1>
            <Badge variant="info">{SKILL_DOMAINS[domain]?.label || domain}</Badge>
          </div>
          <p className="text-gray-400">
            First seen{" "}
            {skill?.firstSeen
              ? new Date(skill.firstSeen).toLocaleDateString()
              : "N/A"}{" "}
            &middot; Last activity{" "}
            {skill?.lastSeen
              ? new Date(skill.lastSeen).toLocaleDateString()
              : "N/A"}
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-5 w-5 text-blue-400" />
            <div>
              <p className="text-xs text-gray-500">Proficiency</p>
              <p className="text-xl font-bold text-blue-400">
                {Math.round(proficiency)}%
              </p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <Folder className="h-5 w-5 text-green-400" />
            <div>
              <p className="text-xs text-gray-500">Projects</p>
              <p className="text-xl font-bold text-green-400">
                {skill?.projectCount || relatedProjects.length}
              </p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <Award className="h-5 w-5 text-yellow-400" />
            <div>
              <p className="text-xs text-gray-500">Certifications</p>
              <p className="text-xl font-bold text-yellow-400">
                {skill?.certificationCount || relatedCerts.length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Proficiency Bar */}
      <Card variant="glass">
        <h2 className="text-sm font-semibold text-gray-300 mb-3">
          Proficiency Level
        </h2>
        <ProgressBar
          value={proficiency}
          label={`${Math.round(proficiency)}% — ${
            proficiency > 80
              ? "Advanced"
              : proficiency > 50
              ? "Intermediate"
              : "Beginner"
          }`}
          showValue
          size="lg"
        />
        {skill?.confidence !== undefined && (
          <p className="text-xs text-gray-500 mt-2">
            Extraction confidence: {Math.round(skill.confidence * 100)}%
          </p>
        )}
      </Card>

      {/* Timeline */}
      {skill?.timeline && skill.timeline.length > 0 && (
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <Calendar className="h-4 w-4 inline mr-1.5" />
            Progression Timeline
          </h2>
          <div className="space-y-3">
            {skill.timeline.map((entry, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-20 text-xs text-gray-500">
                  {new Date(entry.date).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })}
                </div>
                <div className="flex-1">
                  <ProgressBar value={entry.proficiency} size="sm" />
                </div>
                <div className="w-10 text-xs text-gray-400 text-right">
                  {entry.proficiency}%
                </div>
                <Badge
                  variant={
                    entry.source === "github"
                      ? "info"
                      : entry.source === "certification"
                      ? "warning"
                      : "default"
                  }
                >
                  {entry.source}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <Folder className="h-4 w-4 inline mr-1.5" />
            Linked Projects
          </h2>
          <div className="space-y-2">
            {relatedProjects.map(({ node, edge }) => (
              <Link
                key={node!.id}
                href={`/project/${node!.id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <span className="text-sm">{node!.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{edge.type.replace("_", " ")}</Badge>
                  <ExternalLink className="h-3.5 w-3.5 text-gray-600" />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {/* Related Skills */}
      {relatedSkills.length > 0 && (
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <Network className="h-4 w-4 inline mr-1.5" />
            Related Skills
          </h2>
          <div className="flex flex-wrap gap-2">
            {relatedSkills.map(({ node, edge }) => (
              <Link key={node!.id} href={`/skill/${node!.id}`}>
                <Badge variant="info" className="cursor-pointer hover:bg-blue-500/20">
                  {node!.label}
                  <span className="text-[10px] ml-1 opacity-60">
                    {edge.type.replace("_", " ")}
                  </span>
                </Badge>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
