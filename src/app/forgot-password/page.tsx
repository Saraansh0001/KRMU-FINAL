"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Network, Mail, ArrowLeft } from "lucide-react";
import { Button, Input, Card } from "@/components/ui";
import { AnimatedSection } from "@/components/ui/animations";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    setError("");
    setIsLoading(true);
    // TODO: Replace with actual password reset API call in Phase 2
    await new Promise((r) => setTimeout(r, 1500));
    setIsLoading(false);
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-mesh bg-grid flex items-center justify-center px-6 py-12">
      <AnimatedSection className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <Network className="h-8 w-8 text-blue-400" />
            <span className="text-2xl font-bold text-gradient">
              SkillGraph 3D
            </span>
          </Link>
          <h1 className="text-2xl font-bold">Reset Password</h1>
          <p className="text-gray-400 mt-1">
            {sent
              ? "Check your email for a reset link"
              : "Enter your email to receive a password reset link"}
          </p>
        </div>

        <Card variant="glass" className="space-y-6">
          {sent ? (
            <div className="text-center space-y-4 py-4">
              <div className="mx-auto w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                <Mail className="h-8 w-8 text-green-400" />
              </div>
              <p className="text-gray-300">
                We&apos;ve sent a password reset link to{" "}
                <span className="text-white font-medium">{email}</span>
              </p>
              <p className="text-sm text-gray-500">
                Didn&apos;t receive it? Check spam or try again.
              </p>
              <Button
                variant="ghost"
                onClick={() => setSent(false)}
                className="w-full"
              >
                Try again
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={error}
                icon={<Mail className="h-4 w-4" />}
              />
              <Button type="submit" className="w-full" isLoading={isLoading}>
                Send Reset Link
              </Button>
            </form>
          )}
        </Card>

        <div className="text-center mt-6">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-gray-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to login
          </Link>
        </div>
      </AnimatedSection>
    </div>
  );
}
