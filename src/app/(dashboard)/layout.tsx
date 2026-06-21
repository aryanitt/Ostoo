"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { FolderKanban, Search, LogOut, Grid2X2, Loader2, Menu } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useUIStore } from "../../store/useUIStore";
import { Sidebar } from "../../components/layout/Sidebar";
import { Topbar } from "../../components/layout/Topbar";
import { ActivityPanel } from "../../components/activity/ActivityPanel";
import { CommandPalette } from "../../components/layout/CommandPalette";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, checkSession } = useAuthStore();
  const { currentWorkspaceId } = useWorkspaceStore();
  const { sidebarExpanded, setCommandPaletteOpen } = useUIStore();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Authentication guard
  useEffect(() => {
    checkSession();
    setMounted(true);
  }, [checkSession]);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.replace("/login");
    }
  }, [mounted, isAuthenticated, router]);

  if (!mounted || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="text-sm font-semibold text-muted-foreground animate-pulse">Verifying Session...</p>
        </div>
      </div>
    );
  }

  // Find active board name to display in breadcrumbs
  const getActiveBoardName = () => {
    if (pathname.startsWith("/board/")) {
      return "Kanban Board";
    }
    if (pathname === "/workspaces") {
      return "Workspaces Dashboard";
    }
    return "Dashboard";
  };

  return (
    <div className="flex min-h-screen w-full bg-background overflow-hidden relative">
      {/* Sidebar for Desktop / Tablet */}
      <div className="hidden md:block shrink-0">
        <Sidebar />
      </div>

      {/* Slide-out Mobile Sidebar Drawer backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        >
          <div
            className="w-64 bg-card h-full flex flex-col shadow-2xl relative animate-slide-in"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar onCloseMobile={() => setIsMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Topbar */}
        <Topbar
          boardName={getActiveBoardName()}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Content Area */}
        <div className="flex-1 flex min-h-0 overflow-hidden relative">
          <main className="flex-1 flex flex-col min-w-0 overflow-hidden pb-16 md:pb-0">
            {children}
          </main>

          {/* Activity Panel (Visible on large screens) */}
          <div className="hidden lg:block h-full shrink-0">
            <ActivityPanel />
          </div>
        </div>

        {/* Bottom Navigation for Mobile Devices */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-border bg-card/90 backdrop-blur-md flex items-center justify-around px-4 z-40">
          <button
            onClick={() => router.push("/workspaces")}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors focus:outline-none cursor-pointer ${
              pathname === "/workspaces" ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <Grid2X2 className="h-5 w-5" />
            Workspaces
          </button>

          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-muted-foreground hover:text-foreground focus:outline-none cursor-pointer"
          >
            <Search className="h-5 w-5" />
            Search
          </button>

          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-muted-foreground hover:text-foreground focus:outline-none cursor-pointer"
          >
            <Menu className="h-5 w-5" />
            Menu
          </button>

          <button
            onClick={() => {
              useAuthStore.getState().logout();
              router.push("/login");
            }}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-rose-500 focus:outline-none cursor-pointer"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </nav>
      </div>

      {/* Global Command Palette Overlay */}
      <CommandPalette />
    </div>
  );
}
export { DashboardLayout };
