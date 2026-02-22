"use client";

import React, { useMemo, useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Search, Filter, RotateCcw, Info, ExternalLink, Loader2 } from "lucide-react";
import { Button, Card, Badge, Input, ProgressBar } from "@/components/ui";
import { useGraphStore } from "@/store";
import { MOCK_GRAPH, MOCK_SKILLS } from "@/lib/mock-data";
import { NODE_TYPE_COLORS, SKILL_DOMAINS } from "@/lib/constants";
import type { KnowledgeGraph, Skill } from "@/types";

const KnowledgeGraph3D = dynamic(
  () => import("@/components/3d/KnowledgeGraph3D"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-gray-900/50 rounded-2xl animate-pulse flex items-center justify-center text-gray-600">
        Loading 3D Graph...
      </div>
    ),
  }
);

export default function DashboardPage() {
  const { selectedNode, selectNode, filters, setFilters, resetFilters, setGraph } =
    useGraphStore();
  const [graphData, setGraphData] = useState<KnowledgeGraph | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [graphRes, skillsRes] = await Promise.all([
        fetch("/api/graph"),
        fetch("/api/skills"),
      ]);

      if (graphRes.ok) {
        const gData = await graphRes.json();
        if (gData.nodes && gData.nodes.length > 0) {
          setGraphData(gData);
          setGraph(gData);
        }
      }

      if (skillsRes.ok) {
        const sData = await skillsRes.json();
        if (Array.isArray(sData) && sData.length > 0) {
          setSkills(sData);
        }
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [setGraph]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Use real data if available, otherwise fall back to mock data
  const graph = graphData && graphData.nodes.length > 0 ? graphData : MOCK_GRAPH;
  const topSkills = skills.length > 0 ? skills : MOCK_SKILLS;

  // Filter graph based on search & filters
  const filteredGraph = useMemo(() => {
    let nodes = graph.nodes;
    let edges = graph.edges;

    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      const matchedIds = new Set(
        nodes.filter((n) => n.label.toLowerCase().includes(q)).map((n) => n.id)
      );
      nodes = nodes.filter((n) => matchedIds.has(n.id));
      edges = edges.filter(
        (e) => matchedIds.has(e.source) && matchedIds.has(e.target)
      );
    }

    if (filters.nodeTypes.length > 0) {
      const matchedIds = new Set(
        nodes.filter((n) => filters.nodeTypes.includes(n.type)).map((n) => n.id)
      );
      nodes = nodes.filter((n) => matchedIds.has(n.id));
      edges = edges.filter(
        (e) => matchedIds.has(e.source) || matchedIds.has(e.target)
      );
    }

    return { nodes, edges };
  }, [graph, filters]);

  // Stats
  const skillCount = graph.nodes.filter((n) => n.type === "skill").length;
  const projectCount = graph.nodes.filter((n) => n.type === "project").length;
  const certCount = graph.nodes.filter(
    (n) => n.type === "certification"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Knowledge Graph</h1>
          <p className="text-gray-400 text-sm mt-1">
            Interactive 3D view of your skills, projects, and connections
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Skills", value: skillCount, color: "text-blue-400" },
          { label: "Projects", value: projectCount, color: "text-green-400" },
          { label: "Certifications", value: certCount, color: "text-yellow-400" },
          {
            label: "Connections",
            value: graph.edges.length,
            color: "text-purple-400",
          },
        ].map((stat) => (
          <Card key={stat.label} variant="glass" className="py-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              {stat.label}
            </p>
            <p className={`text-2xl font-bold mt-1 ${stat.color}`}>
              {stat.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Main Graph + Sidebar */}
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        {/* 3D Graph */}
        <Card variant="glass" className="p-2 relative">
          {/* Search bar overlay */}
          <div className="absolute top-4 left-4 right-4 z-10 flex gap-2">
            <div className="flex-1 max-w-sm">
              <Input
                placeholder="Search skills, projects..."
                value={filters.searchQuery}
                onChange={(e) =>
                  setFilters({ searchQuery: e.target.value })
                }
                icon={<Search className="h-4 w-4" />}
                className="bg-gray-900/80 backdrop-blur-sm"
              />
            </div>
          </div>

          {/* Legend */}
          <div className="absolute bottom-4 left-4 z-10 flex flex-wrap gap-2">
            {Object.entries(NODE_TYPE_COLORS).map(([type, color]) => (
              <div key={type} className="flex items-center gap-1.5">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-[10px] text-gray-500 capitalize">
                  {type}
                </span>
              </div>
            ))}
          </div>

          <KnowledgeGraph3D
            graph={filteredGraph}
            className="w-full h-[500px] lg:h-[600px] rounded-xl"
          />
        </Card>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Selected Node Details */}
          {selectedNode ? (
            <Card variant="gradient" className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <Badge
                    variant={
                      selectedNode.type === "skill"
                        ? "info"
                        : selectedNode.type === "project"
                        ? "success"
                        : selectedNode.type === "certification"
                        ? "warning"
                        : "default"
                    }
                  >
                    {selectedNode.type}
                  </Badge>
                  <h3 className="text-lg font-semibold mt-2">
                    {selectedNode.label}
                  </h3>
                </div>
                <button
                  onClick={() => selectNode(null)}
                  className="text-gray-500 hover:text-gray-300"
                >
                  &times;
                </button>
              </div>

              {selectedNode.domain && (
                <p className="text-sm text-gray-400">
                  Domain:{" "}
                  <span className="text-gray-300 capitalize">
                    {SKILL_DOMAINS[selectedNode.domain]?.label ||
                      selectedNode.domain}
                  </span>
                </p>
              )}

              <ProgressBar
                value={selectedNode.weight * 100}
                label="Weight"
                showValue
                size="sm"
              />

              {/* Connected nodes */}
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                  Connections
                </p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {graph.edges
                    .filter(
                      (e) =>
                        e.source === selectedNode.id ||
                        e.target === selectedNode.id
                    )
                    .map((edge) => {
                      const connectedId =
                        edge.source === selectedNode.id
                          ? edge.target
                          : edge.source;
                      const connectedNode = graph.nodes.find(
                        (n) => n.id === connectedId
                      );
                      if (!connectedNode) return null;
                      return (
                        <button
                          key={edge.id}
                          onClick={() => selectNode(connectedNode)}
                          className="flex items-center gap-2 w-full px-2 py-1.5 rounded-lg text-sm text-gray-300 hover:bg-gray-800/50 text-left"
                        >
                          <div
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                NODE_TYPE_COLORS[connectedNode.type],
                            }}
                          />
                          <span className="truncate">{connectedNode.label}</span>
                          <span className="text-[10px] text-gray-600 ml-auto capitalize">
                            {edge.type.replace("_", " ")}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Link to detail page */}
              {selectedNode.type === "skill" && (
                <Link href={`/skill/${selectedNode.id}`}>
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    View Details
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              )}
              {selectedNode.type === "project" && (
                <Link href={`/project/${selectedNode.id}`}>
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    View Details
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              )}
            </Card>
          ) : (
            <Card variant="glass" className="text-center py-8">
              <Info className="h-8 w-8 text-gray-600 mx-auto mb-3" />
              <p className="text-sm text-gray-500">
                Click on a node in the graph to view details
              </p>
            </Card>
          )}

          {/* Top Skills */}
          <Card variant="glass" className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-300">
              Top Skills
              {loading && (
                <Loader2 className="h-3 w-3 animate-spin inline ml-2 text-gray-600" />
              )}
            </h3>
            {topSkills.slice(0, 5).map((skill) => (
              <div key={skill.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">{skill.name}</span>
                  <span className="text-gray-500">{skill.proficiency}%</span>
                </div>
                <ProgressBar
                  value={skill.proficiency}
                  size="sm"
                  color={`bg-gradient-to-r ${
                    SKILL_DOMAINS[skill.domain]
                      ? `from-blue-500 to-blue-400`
                      : "from-gray-500 to-gray-400"
                  }`}
                />
              </div>
            ))}
          </Card>

          {/* Quick Filters */}
          <Card variant="glass" className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-300">
              <Filter className="h-4 w-4 inline mr-1.5" />
              Filter by Type
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(NODE_TYPE_COLORS).map(([type, color]) => {
                const isActive = filters.nodeTypes.includes(type);
                return (
                  <button
                    key={type}
                    onClick={() => {
                      setFilters({
                        nodeTypes: isActive
                          ? filters.nodeTypes.filter((t) => t !== type)
                          : [...filters.nodeTypes, type],
                      });
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      isActive
                        ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
                        : "border-gray-700/50 text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="capitalize">{type}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
