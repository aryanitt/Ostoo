"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, FolderKanban, Laptop, Sun, Moon, LogOut, Command, ArrowRight } from "lucide-react";
import { useUIStore } from "../../store/useUIStore";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";
import { api } from "../../services/api";
import { Board, Workspace } from "../../types";

export default function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen, theme, toggleTheme } = useUIStore();
  const { currentWorkspaceId, setCurrentWorkspaceId } = useWorkspaceStore();
  const { logout } = useAuthStore();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 1. Keyboard Shortcuts Hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Ctrl+K / Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
      
      // Close on escape
      if (e.key === "Escape" && commandPaletteOpen) {
        e.preventDefault();
        setCommandPaletteOpen(false);
      }

      // Keyboard Shortcut 'T' (Toggle Theme) when not typing in form inputs
      if (
        e.key.toLowerCase() === "t" &&
        !commandPaletteOpen &&
        !(document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        toggleTheme();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen, toggleTheme]);

  // Focus input on open
  useEffect(() => {
    if (commandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setSelectedIndex(0);
    }
  }, [commandPaletteOpen]);

  // Fetch workspaces & boards
  const { data: workspaces = [] } = useQuery<Workspace[]>({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await api.get("/workspaces");
      return res.data;
    },
    enabled: commandPaletteOpen
  });

  const { data: boards = [] } = useQuery<Board[]>({
    queryKey: ["boards", currentWorkspaceId],
    queryFn: async () => {
      if (!currentWorkspaceId) return [];
      const res = await api.get(`/boards?workspaceId=${currentWorkspaceId}`);
      return res.data;
    },
    enabled: commandPaletteOpen && !!currentWorkspaceId
  });

  if (!commandPaletteOpen) return null;

  // Build commands list
  const workspaceCommands = workspaces.map((w) => ({
    id: `ws-${w.id}`,
    category: "Switch Workspace",
    label: `Switch to ${w.name}`,
    icon: <FolderKanban className="h-4 w-4 text-violet-500" />,
    action: () => {
      setCurrentWorkspaceId(w.id);
      setCommandPaletteOpen(false);
    }
  }));

  const boardCommands = boards.map((b) => ({
    id: `b-${b.id}`,
    category: "Go To Board",
    label: `Open Board: ${b.name}`,
    icon: <FolderKanban className="h-4 w-4 text-emerald-500" />,
    action: () => {
      router.push(`/board/${b.id}`);
      setCommandPaletteOpen(false);
    }
  }));

  const actionCommands = [
    {
      id: "theme-toggle",
      category: "Theme settings",
      label: `Switch Theme (Currently: ${theme.toUpperCase()})`,
      icon: theme === "dark" ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-500" />,
      action: () => {
        toggleTheme();
        setCommandPaletteOpen(false);
      }
    },
    {
      id: "action-logout",
      category: "Account settings",
      label: "Sign Out",
      icon: <LogOut className="h-4 w-4 text-rose-500" />,
      action: () => {
        logout();
        router.push("/login");
        setCommandPaletteOpen(false);
      }
    }
  ];

  const allItems = [...boardCommands, ...workspaceCommands, ...actionCommands];
  
  const filteredItems = allItems.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setCommandPaletteOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-xs p-4 pt-[15vh] animate-fade-in"
      onClick={handleBackdropClick}
    >
      <div
        ref={containerRef}
        className="w-full max-w-xl rounded-xl border border-border bg-card text-card-foreground shadow-2xl overflow-hidden flex flex-col max-h-[400px] animate-scale-up"
        onKeyDown={handleKeyDown}
      >
        {/* Search header */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search boards..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border/80 bg-muted px-1.5 font-mono text-[9px] font-medium opacity-100 shrink-0">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredItems.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.id}
                onClick={item.action}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left text-sm cursor-pointer transition-colors ${
                  isSelected ? "bg-accent text-accent-foreground font-medium" : "text-foreground"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.icon}
                  <div className="min-w-0">
                    <p className="truncate leading-none mb-0.5">{item.label}</p>
                    <p className="text-[10px] text-muted-foreground leading-none">{item.category}</p>
                  </div>
                </div>
                {isSelected && <ArrowRight className="h-4 w-4 text-primary shrink-0 animate-pulse" />}
              </button>
            );
          })}
          {filteredItems.length === 0 && (
            <div className="py-8 text-center text-sm text-muted-foreground">No actions found. Try another query.</div>
          )}
        </div>

        {/* Footer info panel */}
        <div className="border-t border-border bg-muted/30 px-4 py-2.5 flex items-center justify-between text-[10px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigation</span>
            <span>↵ Select</span>
          </div>
          <div className="flex items-center gap-1">
            <Command className="h-3 w-3" />
            <span>Shortcut: Press T to toggle dark theme anytime</span>
          </div>
        </div>
      </div>
    </div>
  );
}
export { CommandPalette };
