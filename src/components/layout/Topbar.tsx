"use client";

import React from "react";
import { Menu, Search, Bell, Keyboard, HelpCircle } from "lucide-react";
import { useUIStore } from "../../store/useUIStore";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../services/api";
import { Workspace } from "../../types";
import { Avatar } from "../ui/Avatar";
import { Tooltip } from "../ui/Tooltip";

interface TopbarProps {
  boardName?: string;
  onOpenMobileSidebar?: () => void;
}

export default function Topbar({ boardName, onOpenMobileSidebar }: TopbarProps) {
  const { setCommandPaletteOpen } = useUIStore();
  const { currentWorkspaceId } = useWorkspaceStore();

  // Fetch workspaces to resolve name
  const { data: workspaces = [] } = useQuery<Workspace[]>({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await api.get("/workspaces");
      return res.data;
    }
  });

  const activeWorkspace = workspaces.find((w) => w.id === currentWorkspaceId);

  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-border bg-card/60 backdrop-blur-md px-4 sticky top-0 z-30 select-none">
      {/* Left: Mobile menu toggle + breadcrumb path */}
      <div className="flex items-center gap-3">
        {onOpenMobileSidebar && (
          <button
            onClick={onOpenMobileSidebar}
            className="md:hidden rounded-lg p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        {/* Breadcrumbs */}
        <div className="flex items-center gap-1.5 text-sm">
          <span className="font-semibold text-muted-foreground truncate max-w-[120px] md:max-w-none">
            {activeWorkspace?.name || "Workspace"}
          </span>
          <span className="text-muted-foreground/60">/</span>
          <span className="font-bold text-foreground truncate max-w-[120px] md:max-w-none">
            {boardName || "Dashboard"}
          </span>
        </div>
      </div>

      {/* Right: Search + Tools + Profile */}
      <div className="flex items-center gap-3">
        {/* Clickable Search Trigger Input simulating input */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex h-9 w-40 md:w-60 items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted/80 transition-colors cursor-pointer select-none focus:outline-none"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Search...
          </span>
          <kbd className="pointer-events-none hidden md:inline-flex h-5 select-none items-center gap-1 rounded border border-border/80 bg-background px-1.5 font-mono text-[9px] font-medium opacity-100">
            Ctrl+K
          </kbd>
        </button>

        {/* Notifications and Shortcuts tips */}
        <Tooltip content="Keyboard Shortcuts">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="rounded-lg p-2 hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
          >
            <Keyboard className="h-4 w-4" />
          </button>
        </Tooltip>

        <Tooltip content="Notifications">
          <button className="relative rounded-lg p-2 hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-primary" />
          </button>
        </Tooltip>

        {/* User initials/avatar */}
        <div className="ml-1 border-l border-border pl-3">
          <Avatar name={activeWorkspace?.name || "User"} size="sm" />
        </div>
      </div>
    </header>
  );
}
export { Topbar };
