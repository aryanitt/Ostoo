"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FolderKanban, Terminal, Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "../../../store/useAuthStore";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading, error } = useAuthStore();

  const [email, setEmail] = useState("admin@workspaceflow.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    // If already logged in, skip login page
    if (isAuthenticated) {
      router.replace("/workspaces");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!email || !password) {
      setValidationError("Please fill in all fields.");
      return;
    }

    const success = await login(email, password);
    if (success) {
      router.replace("/workspaces");
    }
  };

  return (
    <div className="flex-1 min-h-screen w-full flex items-center justify-center bg-radial from-neutral-900 via-background to-background relative p-4 select-none">
      {/* Premium glowing background overlay */}
      <div className="absolute top-1/4 left-1/4 h-[350px] w-[350px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-[350px] w-[350px] bg-violet-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Card Wrapper */}
      <div className="w-full max-w-[480px] bg-card/65 backdrop-blur-md border border-border/80 p-8 rounded-2xl shadow-2xl relative z-10 animate-scale-up">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 mb-3">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome to WorkspaceFlow</h1>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            label="Email Address"
            placeholder="name@workspaceflow.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[2.2rem] text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Error Feedbacks */}
          {(error || validationError) && (
            <div className="p-3 text-xs font-semibold rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-center animate-fade-in">
              {validationError || error}
            </div>
          )}

          <Button type="submit" className="w-full mt-6" isLoading={isLoading}>
            Sign In to Workspace
          </Button>
        </form>
      </div>
    </div>
  );
}
