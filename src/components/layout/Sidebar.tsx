"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FolderKanban,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Plus,
  Terminal,
  Sun,
  Moon,
  Clock
} from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useUIStore } from "../../store/useUIStore";
import { useAuthStore } from "../../store/useAuthStore";
import { api } from "../../services/api";
import { Board } from "../../types";
import { WorkspaceSwitcher } from "../workspace/WorkspaceSwitcher";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import { Button } from "../ui/Button";

interface SidebarProps {
  onCloseMobile?: () => void;
}

export default function Sidebar({ onCloseMobile }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const { currentWorkspaceId } = useWorkspaceStore();
  const { sidebarExpanded, toggleSidebar, theme, toggleTheme } = useUIStore();
  const { logout, session } = useAuthStore();

  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
  const [boardName, setBoardName] = useState("");
  const [boardDesc, setBoardDesc] = useState("");
  const [boardError, setBoardError] = useState("");

  // Fetch Boards for the active workspace
  const { data: boards = [], isLoading } = useQuery<Board[]>({
    queryKey: ["boards", currentWorkspaceId],
    queryFn: async () => {
      if (!currentWorkspaceId) return [];
      const res = await api.get(`/boards?workspaceId=${currentWorkspaceId}`);
      return res.data;
    },
    enabled: !!currentWorkspaceId
  });

  // Create Board Mutation
  const createBoardMutation = useMutation({
    mutationFn: async (boardData: { workspaceId: string; name: string; description: string }) => {
      const res = await api.post("/boards", boardData);
      return res.data;
    },
    onSuccess: (newBoard) => {
      queryClient.invalidateQueries({ queryKey: ["boards", currentWorkspaceId] });
      setIsBoardModalOpen(false);
      setBoardName("");
      setBoardDesc("");
      setBoardError("");
      
      // Navigate to the new board
      router.push(`/board/${newBoard.id}`);
      if (onCloseMobile) onCloseMobile();
    },
    onError: (err: any) => {
      setBoardError(err.response?.data?.message || "Failed to create board");
    }
  });

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspaceId) return;
    if (!boardName.trim()) {
      setBoardError("Board name is required");
      return;
    }
    createBoardMutation.mutate({
      workspaceId: currentWorkspaceId,
      name: boardName,
      description: boardDesc
    });
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <aside
      className={`fixed md:sticky top-0 bottom-0 left-0 z-40 flex flex-col border-r border-border bg-card text-card-foreground transition-all duration-300 shadow-xs h-screen select-none ${
        sidebarExpanded ? "w-64" : "w-16"
      }`}
    >
      {/* Sidebar Header / Logo (Osto branding) */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        {sidebarExpanded ? (
          <Link href="/" className="flex items-center gap-2 pl-1">
            <span className="font-bold text-[22px] tracking-tight text-[#1a365d] dark:text-[#818cf8] select-none font-sans">
              osto
            </span>
          </Link>
        ) : (
          <Link href="/" className="mx-auto flex items-center justify-center">
            <span className="font-bold text-[22px] tracking-tight text-[#1a365d] dark:text-[#818cf8] select-none font-sans">
              o
            </span>
          </Link>
        )}

        {/* Collapse Toggle Button (Desktop only) */}
        <button
          onClick={toggleSidebar}
          className="hidden md:flex h-5 w-5 items-center justify-center rounded-full border border-border bg-card hover:bg-accent text-muted-foreground absolute -right-2.5 top-5.5 shadow-sm hover:text-foreground cursor-pointer"
        >
          {sidebarExpanded ? <ChevronLeft className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </button>
      </div>

      {/* Workspace Selector Segment */}
      <div className="p-3 border-b border-border space-y-1">
        {sidebarExpanded && (
          <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70 px-1">
            Workspace
          </p>
        )}
        {sidebarExpanded ? <WorkspaceSwitcher /> : (
          <div className="flex justify-center py-1">
            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
              W
            </div>
          </div>
        )}
      </div>

      {/* Main Navigation Links with sub-items for active boards */}
      <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-6">
        <div>
          {sidebarExpanded && (
            <div className="flex items-center justify-between px-2 mb-2">
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70">
                Boards & Pipelines
              </p>
              <button
                onClick={() => setIsBoardModalOpen(true)}
                className="rounded-full p-0.5 hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
                title="Create Board"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <nav className="space-y-1">
            {isLoading ? (
              <div className="px-2 space-y-2 py-1">
                <div className="h-7 bg-muted animate-pulse rounded" />
                <div className="h-7 bg-muted animate-pulse rounded" />
              </div>
            ) : boards.length > 0 ? (
              boards.map((board) => {
                const isActive = pathname === `/board/${board.id}`;
                return (
                  <div key={board.id} className="space-y-0.5">
                    <Link
                      href={`/board/${board.id}`}
                      onClick={() => {
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer select-none ${
                        isActive
                          ? "bg-[#6366f1]/10 text-[#4f46e5] font-semibold border-l-2 border-[#4f46e5] rounded-l-none"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      }`}
                    >
                      <FolderKanban className={`h-4 w-4 shrink-0 ${isActive ? "text-[#4f46e5]" : ""}`} />
                      {sidebarExpanded && <span className="truncate">{board.name}</span>}
                    </Link>

                    {/* Nested Board Columns (Sub-Items exactly like cloud security, endpoint security in the screenshot) */}
                    {sidebarExpanded && isActive && board.columns && board.columns.length > 0 && (
                      <div className="pl-9 pr-2 py-1 border-l border-border/60 ml-5 space-y-1.5 animate-slide-in">
                        {board.columns.map((col) => (
                          <div
                            key={col.id}
                            className="text-xs text-muted-foreground/80 hover:text-foreground cursor-pointer transition-colors flex items-center gap-1.5 py-0.5 select-none"
                            title={`Scrolls to column ${col.name}`}
                            onClick={() => {
                              const el = document.getElementById(`col-header-${col.id}`);
                              if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
                            }}
                          >
                            <span className="h-1 w-1 rounded-full bg-muted-foreground/40 shrink-0" />
                            <span className="truncate">{col.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              sidebarExpanded && (
                <div className="px-2 py-3 text-xs text-muted-foreground text-center bg-muted/20 border border-dashed border-border rounded-lg">
                  No active boards
                </div>
              )
            )}
          </nav>
        </div>
      </div>

      {/* Heads Up Alert Box (Sleek light-green card at the bottom of the sidebar) */}
      {sidebarExpanded && (
        <div className="px-3.5 mb-2 shrink-0">
          <div className="bg-[#f0fdf4] border border-[#dcfce7] dark:bg-emerald-950/25 dark:border-emerald-900/35 rounded-xl p-3 text-xs text-[#166534] dark:text-emerald-300 shadow-2xs select-none">
            <span className="font-bold text-[9px] uppercase tracking-wider text-[#15803d] dark:text-emerald-500 block mb-1">
              Heads Up
            </span>
            <p className="text-[11px] leading-relaxed">
              {currentWorkspaceId === "w-1" && "2 payment gateway SDK tasks ready for integration review."}
              {currentWorkspaceId === "w-2" && "Diwali launch landing banner promotions launch in 3 days."}
              {currentWorkspaceId === "w-3" && "3 dispatch route driver optimizations pending approval."}
              {!["w-1", "w-2", "w-3"].includes(currentWorkspaceId || "") && "Review your active task list and clear approvals backlog."}
            </p>
          </div>
        </div>
      )}

      {/* Bottom Actions Area */}
      <div className="p-3 border-t border-border mt-auto space-y-2">
        {/* Toggle Theme button */}
        <button
          onClick={toggleTheme}
          className="flex w-full items-center justify-center md:justify-start gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer select-none transition-colors"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {sidebarExpanded && <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
        </button>

        {/* User initials / email */}
        {sidebarExpanded && session?.user && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/30 rounded-lg border border-border/40 mb-2 truncate">
            <div className="h-6 w-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10px] shrink-0">
              {session.user.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-tight text-foreground truncate">{session.user.name}</p>
              <p className="text-[10px] leading-tight text-muted-foreground truncate">{session.user.email}</p>
            </div>
          </div>
        )}

        {/* Log Out */}
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center md:justify-start gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer select-none"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {sidebarExpanded && <span>Sign Out</span>}
        </button>
      </div>

      {/* Board Creation Modal */}
      <Modal isOpen={isBoardModalOpen} onClose={() => setIsBoardModalOpen(false)} title="Create New Board">
        <form onSubmit={handleCreateBoard} className="space-y-4">
          <Input
            label="Board Name"
            placeholder="e.g. Design Iterations, Development Backlog"
            value={boardName}
            onChange={(e) => setBoardName(e.target.value)}
            error={boardError}
            required
            autoFocus
          />
          <Textarea
            label="Board Description"
            placeholder="Brief details about this specific task board."
            value={boardDesc}
            onChange={(e) => setBoardDesc(e.target.value)}
            rows={3}
          />
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsBoardModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createBoardMutation.isPending}>
              Create Board
            </Button>
          </div>
        </form>
      </Modal>
    </aside>
  );
}
export { Sidebar };
