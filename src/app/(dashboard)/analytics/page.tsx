"use client";

import React from "react";
import {
  TrendingUp,
  PieChart,
  Activity,
  Award,
  BarChart3,
  Calendar,
} from "lucide-react";
import { Card, Badge, ProgressBar } from "@/components/ui";
import { MOCK_ANALYTICS } from "@/lib/mock-data";
import { SKILL_DOMAINS } from "@/lib/constants";

export default function AnalyticsPage() {
  const analytics = MOCK_ANALYTICS;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics & Progress</h1>
        <p className="text-gray-400 text-sm mt-1">
          Track your learning progression and skill growth over time
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Skills</p>
              <p className="text-2xl font-bold">
                {analytics.topSkills.length}
              </p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Activity className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Avg. Proficiency</p>
              <p className="text-2xl font-bold">
                {Math.round(
                  analytics.topSkills.reduce(
                    (sum, s) => sum + s.proficiency,
                    0
                  ) / analytics.topSkills.length
                )}
                %
              </p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
              <Award className="h-5 w-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Certifications</p>
              <p className="text-2xl font-bold">
                {analytics.certificationMilestones.length}
              </p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <PieChart className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Domains</p>
              <p className="text-2xl font-bold">
                {analytics.domainDistribution.length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Skill Growth Chart (simplified bar chart) */}
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <BarChart3 className="h-4 w-4 inline mr-1.5" />
            Skill Growth Over Time
          </h2>
          <div className="flex items-end gap-2 h-48">
            {analytics.skillGrowth.map((point) => {
              const maxCount = Math.max(
                ...analytics.skillGrowth.map((p) => p.count)
              );
              const height = (point.count / maxCount) * 100;
              return (
                <div
                  key={point.date}
                  className="flex-1 flex flex-col items-center gap-1"
                >
                  <span className="text-[10px] text-gray-500">
                    {point.count}
                  </span>
                  <div
                    className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-md transition-all duration-500"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-[9px] text-gray-600 truncate w-full text-center">
                    {point.date}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Domain Distribution */}
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <PieChart className="h-4 w-4 inline mr-1.5" />
            Domain Distribution
          </h2>
          <div className="space-y-3">
            {analytics.domainDistribution.map((domain) => {
              const domainKey = Object.entries(SKILL_DOMAINS).find(
                ([, v]) => v.label === domain.domain
              )?.[0];
              const color = domainKey
                ? SKILL_DOMAINS[domainKey].hex
                : "#6b7280";
              return (
                <div key={domain.domain}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{domain.domain}</span>
                    <span className="text-gray-500">
                      {domain.count} skills ({domain.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${domain.percentage}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Top Skills Ranking */}
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <TrendingUp className="h-4 w-4 inline mr-1.5" />
            Top Skills
          </h2>
          <div className="space-y-3">
            {analytics.topSkills.map((skill, i) => (
              <div key={skill.name} className="flex items-center gap-3">
                <span className="w-6 text-xs text-gray-600 font-mono">
                  #{i + 1}
                </span>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{skill.name}</span>
                    <span className="text-gray-500">
                      {skill.proficiency}%
                    </span>
                  </div>
                  <ProgressBar value={skill.proficiency} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Learning Frequency */}
        <Card variant="glass">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <Activity className="h-4 w-4 inline mr-1.5" />
            Weekly Learning Activity
          </h2>
          <div className="flex items-end gap-3 h-40">
            {analytics.learningFrequency.map((week) => {
              const maxHours = Math.max(
                ...analytics.learningFrequency.map((w) => w.hours)
              );
              const height = (week.hours / maxHours) * 100;
              return (
                <div
                  key={week.week}
                  className="flex-1 flex flex-col items-center gap-1"
                >
                  <span className="text-[10px] text-gray-500">
                    {week.hours}h
                  </span>
                  <div
                    className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-md"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-xs text-gray-600">{week.week}</span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Certification Milestones */}
        <Card variant="glass" className="lg:col-span-2">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            <Calendar className="h-4 w-4 inline mr-1.5" />
            Certification Milestones
          </h2>
          {analytics.certificationMilestones.length > 0 ? (
            <div className="space-y-4">
              {analytics.certificationMilestones.map((cert, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-16 text-sm text-gray-500">
                    {new Date(cert.date).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400 border-2 border-yellow-400/30" />
                  <div className="flex-1 p-3 rounded-xl bg-gray-800/30 border border-gray-700/50">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-yellow-400" />
                      <span className="text-sm font-medium">{cert.name}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No certifications yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
