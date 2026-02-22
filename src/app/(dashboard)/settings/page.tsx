"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Github,
  FileText,
  Award,
  RefreshCw,
  Download,
  Shield,
  User,
  Trash2,
  CheckCircle,
  ExternalLink,
  XCircle,
  Loader2,
} from "lucide-react";
import { Button, Card, Badge, Input } from "@/components/ui";
import { useSession } from "next-auth/react";

interface IntegrationStatus {
  id: string;
  platform: string;
  status: string;
  lastSynced: string | null;
  metadata?: string | null;
}

interface SyncResult {
  success: boolean;
  summary: Record<string, unknown>;
  error?: string;
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const [integrations, setIntegrations] = useState<IntegrationStatus[]>([]);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchIntegrations = useCallback(async () => {
    try {
      const res = await fetch("/api/integrations");
      if (res.ok) {
        const data = await res.json();
        setIntegrations(data);
      }
    } catch (err) {
      console.error("Failed to fetch integrations:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIntegrations();
  }, [fetchIntegrations]);

  const getStatus = (platform: string) =>
    integrations.find((i) => i.platform === platform);

  const isConnected = (platform: string) =>
    getStatus(platform)?.status === "connected";

  const handleSync = async (platform: string) => {
    setSyncing(platform);
    setSyncResult(null);
    try {
      const res = await fetch(`/api/integrations/${platform}/sync`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        setSyncResult({ success: true, summary: data.summary });
        // Rebuild the knowledge graph after sync
        await fetch("/api/graph/rebuild", { method: "POST" });
      } else {
        setSyncResult({
          success: false,
          summary: {},
          error: data.error || "Sync failed",
        });
      }
      await fetchIntegrations();
    } catch (err) {
      setSyncResult({
        success: false,
        summary: {},
        error: err instanceof Error ? err.message : "Sync failed",
      });
    } finally {
      setSyncing(null);
    }
  };

  const handleConnect = async (platform: string) => {
    if (platform === "github") {
      // Use the env variable token directly
      setSyncing("github");
      try {
        // Mark as connected with the env-backed token
        await fetch("/api/integrations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform: "github",
            accessToken: "__ENV_TOKEN__", // API route will use env fallback
          }),
        });
        // Then sync
        await handleSync("github");
      } catch (err) {
        console.error("GitHub connect error:", err);
        setSyncing(null);
      }
    } else if (platform === "notion") {
      setSyncing("notion");
      try {
        await fetch("/api/integrations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform: "notion",
            accessToken: "__ENV_TOKEN__",
          }),
        });
        await handleSync("notion");
      } catch (err) {
        console.error("Notion connect error:", err);
        setSyncing(null);
      }
    }
  };

  const handleDisconnect = async (platform: string) => {
    try {
      await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, accessToken: null }),
      });
      await fetchIntegrations();
    } catch (err) {
      console.error("Disconnect error:", err);
    }
  };

  const formatLastSynced = (dateStr: string | null) => {
    if (!dateStr) return "Never";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">
          Manage your account, integrations, and preferences
        </p>
      </div>

      {/* Account */}
      <Card variant="glass">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">
          <User className="h-4 w-4 inline mr-1.5" />
          Account
        </h2>
        <div className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Your name"
            defaultValue={session?.user?.name || ""}
          />
          <Input
            label="Email"
            type="email"
            placeholder="your@email.com"
            defaultValue={session?.user?.email || ""}
          />
          <Button size="sm">Save Changes</Button>
        </div>
      </Card>

      {/* Sync Result Banner */}
      {syncResult && (
        <Card
          variant="glass"
          className={
            syncResult.success
              ? "border-green-500/30 bg-green-500/5"
              : "border-red-500/30 bg-red-500/5"
          }
        >
          <div className="flex items-start gap-3">
            {syncResult.success ? (
              <CheckCircle className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <h3 className="font-medium text-sm">
                {syncResult.success ? "Sync Complete!" : "Sync Failed"}
              </h3>
              {syncResult.success ? (
                <div className="text-xs text-gray-400 mt-1 space-y-0.5">
                  {Object.entries(syncResult.summary).map(([key, val]) =>
                    key !== "skills" ? (
                      <p key={key}>
                        {key.replace(/([A-Z])/g, " $1").trim()}: <span className="text-gray-200">{String(val)}</span>
                      </p>
                    ) : null
                  )}
                </div>
              ) : (
                <p className="text-xs text-red-400 mt-1">
                  {syncResult.error}
                </p>
              )}
            </div>
            <button
              onClick={() => setSyncResult(null)}
              className="text-gray-500 hover:text-gray-300"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        </Card>
      )}

      {/* Connected Integrations */}
      <Card variant="glass">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">
          Connected Integrations
        </h2>

        {loading ? (
          <div className="flex items-center justify-center py-8 text-gray-500">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            Loading integrations...
          </div>
        ) : (
          <div className="space-y-4">
            {/* GitHub */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/30 border border-gray-700/30">
              <Github className="h-8 w-8 text-white shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-sm">GitHub</h3>
                  {isConnected("github") ? (
                    <Badge variant="success">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Connected
                    </Badge>
                  ) : (
                    <Badge variant="warning">Not Connected</Badge>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Import repositories and contribution data
                  {isConnected("github") && getStatus("github")?.lastSynced && (
                    <span className="ml-2 text-gray-600">
                      · Last synced: {formatLastSynced(getStatus("github")!.lastSynced)}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                {isConnected("github") ? (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSync("github")}
                      isLoading={syncing === "github"}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Sync
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDisconnect("github")}
                      className="text-red-400 hover:text-red-300"
                    >
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => handleConnect("github")}
                    isLoading={syncing === "github"}
                  >
                    Connect
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {/* Notion */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/30 border border-gray-700/30">
              <FileText className="h-8 w-8 text-white shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-sm">Notion</h3>
                  {isConnected("notion") ? (
                    <Badge variant="success">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Connected
                    </Badge>
                  ) : (
                    <Badge variant="warning">Not Connected</Badge>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Import notes and documentation
                  {isConnected("notion") && getStatus("notion")?.lastSynced && (
                    <span className="ml-2 text-gray-600">
                      · Last synced: {formatLastSynced(getStatus("notion")!.lastSynced)}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                {isConnected("notion") ? (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSync("notion")}
                      isLoading={syncing === "notion"}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Sync
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDisconnect("notion")}
                      className="text-red-400 hover:text-red-300"
                    >
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => handleConnect("notion")}
                    isLoading={syncing === "notion"}
                  >
                    Connect
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {/* Certifications */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/30 border border-gray-700/30">
              <Award className="h-8 w-8 text-yellow-400 shrink-0" />
              <div className="flex-1">
                <h3 className="font-medium text-sm">Certifications</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Manage uploaded certifications
                </p>
              </div>
              <Button variant="outline" size="sm">
                Manage
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Privacy */}
      <Card variant="glass">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">
          <Shield className="h-4 w-4 inline mr-1.5" />
          Privacy Settings
        </h2>
        <div className="space-y-4">
          {[
            {
              label: "Public Profile",
              description: "Allow others to view your knowledge graph",
              defaultChecked: false,
            },
            {
              label: "Show Skill Proficiency",
              description: "Display proficiency scores publicly",
              defaultChecked: false,
            },
            {
              label: "Analytics Sharing",
              description: "Share anonymized data to improve recommendations",
              defaultChecked: true,
            },
          ].map((setting) => (
            <label
              key={setting.label}
              className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-800/30 cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium">{setting.label}</p>
                <p className="text-xs text-gray-500">{setting.description}</p>
              </div>
              <input
                type="checkbox"
                defaultChecked={setting.defaultChecked}
                className="w-5 h-5 rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-blue-500/50"
              />
            </label>
          ))}
        </div>
      </Card>

      {/* Data Management */}
      <Card variant="glass">
        <h2 className="text-sm font-semibold text-gray-300 mb-4">
          Data Management
        </h2>
        <div className="space-y-3">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" />
            Export My Data
          </Button>
          <div className="pt-4 border-t border-gray-800">
            <Button variant="danger" size="sm">
              <Trash2 className="h-4 w-4" />
              Delete Account
            </Button>
            <p className="text-xs text-gray-600 mt-2">
              This action is irreversible. All your data will be permanently
              deleted.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
