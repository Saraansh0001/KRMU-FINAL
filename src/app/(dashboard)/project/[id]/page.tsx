"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  GitBranch,
  Code,
  Calendar,
  ExternalLink,
  Network,
} from "lucide-react";
import { Button, Card, Badge, ProgressBar } from "@/components/ui";
import { MOCK_PROJECTS, MOCK_GRAPH } from "@/lib/mock-data";

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.id as string;

  const project = MOCK_PROJECTS.find((p) => p.id === projectId);
  const graphNode = MOCK_GRAPH.nodes.find((n) => n.id === projectId);

  // Get connected skills
  const connections = MOCK_GRAPH.edges
    .filter((e) => e.source === projectId || e.target === projectId)
    .map((edge) => {
      const connectedId =
        edge.source === projectId ? edge.target : edge.source;
      const node = MOCK_GRAPH.nodes.find((n) => n.id === connectedId);
      return { edge, node };
    })
    .filter((c) => c.node);

  if (!project && !graphNode) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400">Project not found</p>
        <Link href="/dashboard">
          <Button variant="ghost" className="mt-4">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const name = project?.name || graphNode?.label || "Unknown Project";
  const description = project?.description;

  return (
    <div className="space-y-6 max-w-4xl">
      <Link href="/dashboard">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4" />
          Back to Graph
        </Button>
      </Link>

      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">{name}</h1>
          <Badge variant="success">Project</Badge>
          {project?.language && <Badge>{project.language}</Badge>}
        </div>
        {description && <p className="text-gray-400">{description}</p>}
      </div>

      {/* Overview */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <GitBranch className="h-5 w-5 text-green-400" />
            <div>
              <p className="text-xs text-gray-500">Contributions</p>
              <p className="text-xl font-bold text-green-400">
                {project?.contributionCount || 0}
              </p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <Code className="h-5 w-5 text-blue-400" />
            <div>
              <p className="text-xs text-gray-500">Skills Used</p>
              <p className="text-xl font-bold text-blue-400">
                {project?.skills.length || connections.filter((c) => c.node!.type === "skill").length}
              </p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-purple-400" />
            <div>
              <p className="text-xs text-gray-500">Last Updated</p>
              <p className="text-sm font-bold text-purple-400">
                {project?.lastUpdated
                  ? new Date(project.lastUpdated).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Repository Link */}
      {project?.repositoryUrl && (
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-3">Repository</h2>
          <a
            href={project.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
          >
            <GitBranch className="h-4 w-4" />
            {project.repositoryUrl}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Card>
      )}

      {/* Skills Used */}
      <Card variant="glass">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">
          <Code className="h-4 w-4 inline mr-1.5" />
          Skills Used
        </h2>
        <div className="flex flex-wrap gap-2">
          {(project?.skills || []).map((skill) => (
            <Badge key={skill} variant="info" className="cursor-pointer">
              {skill}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Related Concepts */}
      {project?.concepts && project.concepts.length > 0 && (
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <Network className="h-4 w-4 inline mr-1.5" />
            Related Concepts
          </h2>
          <div className="flex flex-wrap gap-2">
            {project.concepts.map((concept) => (
              <Badge key={concept} className="cursor-pointer">
                {concept}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Connection Graph */}
      <Card variant="glass">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">
          All Connections
        </h2>
        <div className="space-y-2">
          {connections.map(({ node, edge }) => (
            <div
              key={edge.id}
              className="flex items-center justify-between p-3 rounded-xl bg-gray-800/30"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor:
                      node!.type === "skill"
                        ? "#3b82f6"
                        : node!.type === "concept"
                        ? "#ec4899"
                        : "#6b7280",
                  }}
                />
                <span className="text-sm">{node!.label}</span>
                <Badge>{node!.type}</Badge>
              </div>
              <div className="flex items-center gap-3">
                <ProgressBar
                  value={edge.strength * 100}
                  size="sm"
                  className="w-20"
                />
                <span className="text-xs text-gray-500">
                  {Math.round(edge.strength * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
