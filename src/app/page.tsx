"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../store/useAuthStore";
import { Loader2 } from "lucide-react";

export default function RootPage() {
  const router = useRouter();
  const { isAuthenticated, checkSession } = useAuthStore();

  useEffect(() => {
    // Validate session on page load
    checkSession();
    
    // Perform redirection based on state
    if (isAuthenticated) {
      router.replace("/workspaces");
    } else {
      router.replace("/login");
    }
  }, [isAuthenticated, router, checkSession]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-background text-foreground select-none">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-sm font-semibold text-muted-foreground animate-pulse">Loading WorkspaceFlow...</p>
      </div>
    </div>
  );
}
