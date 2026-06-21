"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Users, ExternalLink, Calendar, PlusCircle, ArrowRight, ChevronRight } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { api } from "@/services/api";
import { Workspace, Board } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

export default function WorkspacesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { currentWorkspaceId, setCurrentWorkspaceId } = useWorkspaceStore();

  const [wsSearch, setWsSearch] = useState("");
  const [isWsModalOpen, setIsWsModalOpen] = useState(false);
  
  // Workspace creation
  const [wsName, setWsName] = useState("");
  const [wsDesc, setWsDesc] = useState("");
  const [wsError, setWsError] = useState("");

  // Fetch workspaces
  const { data: workspaces = [], isLoading: isLoadingWs } = useQuery<Workspace[]>({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await api.get("/workspaces");
      return res.data;
    }
  });

  // Fetch boards for current workspace
  const { data: boards = [], isLoading: isLoadingBoards } = useQuery<Board[]>({
    queryKey: ["boards", currentWorkspaceId],
    queryFn: async () => {
      if (!currentWorkspaceId) return [];
      const res = await api.get(`/boards?workspaceId=${currentWorkspaceId}`);
      return res.data;
    },
    enabled: !!currentWorkspaceId
  });

  // Fetch tasks for current workspace
  const { data: wsTasks = [], isLoading: isLoadingTasks } = useQuery<any[]>({
    queryKey: ["tasks", currentWorkspaceId],
    queryFn: async () => {
      if (!currentWorkspaceId) return [];
      const res = await api.get(`/tasks?workspaceId=${currentWorkspaceId}`);
      return res.data;
    },
    enabled: !!currentWorkspaceId
  });

  // Create Workspace Mutation
  const createWorkspaceMutation = useMutation({
    mutationFn: async (wsData: { name: string; description: string }) => {
      const res = await api.post("/workspaces", wsData);
      return res.data;
    },
    onSuccess: (newWs) => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      setCurrentWorkspaceId(newWs.id);
      setIsWsModalOpen(false);
      setWsName("");
      setWsDesc("");
      setWsError("");
    },
    onError: (err: any) => {
      setWsError(err.response?.data?.message || "Failed to create workspace");
    }
  });

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsName.trim()) {
      setWsError("Workspace name is required");
      return;
    }
    createWorkspaceMutation.mutate({ name: wsName, description: wsDesc });
  };

  const activeWorkspace = workspaces.find((w) => w.id === currentWorkspaceId) || workspaces[0];

  const filteredWorkspaces = workspaces.filter((w) =>
    w.name.toLowerCase().includes(wsSearch.toLowerCase())
  );

  // Live Calculated Metrics for active workspace
  const doneTasksCount = wsTasks.filter((t: any) => t.status === "done").length;
  const totalTasksCount = wsTasks.length;
  const completionRate = totalTasksCount > 0 ? Math.round((doneTasksCount / totalTasksCount) * 100) : 0;
  const backlogCount = wsTasks.filter((t: any) => t.status === "review" || t.status === "in-progress").length;

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8 select-none bg-slate-50/30 dark:bg-transparent">
      {/* Workspace Switcher/Selection Cards Row */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">Select a Active Workspace</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Toggle context or create new environments</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search workspaces..."
                value={wsSearch}
                onChange={(e) => setWsSearch(e.target.value)}
                className="h-10 w-44 md:w-56 pl-9 pr-3 rounded-lg border border-border bg-card text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <Button size="sm" onClick={() => setIsWsModalOpen(true)} className="font-semibold text-xs h-10 cursor-pointer">
              <Plus className="h-4 w-4 mr-1.5" />
              Workspace
            </Button>
          </div>
        </div>

        {/* Workspace List Horizontal Scroll Container */}
        <div className="flex overflow-x-auto gap-4 pb-3 scrollbar-thin scroll-smooth min-w-0 pr-1 select-none">
          {isLoadingWs ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="w-[320px] shrink-0 h-32 bg-card border border-border animate-pulse rounded-xl" />
            ))
          ) : filteredWorkspaces.map((ws) => {
            const isSelected = ws.id === currentWorkspaceId;
            return (
              <div
                key={ws.id}
                onClick={() => setCurrentWorkspaceId(ws.id)}
                className={`cursor-pointer rounded-xl p-5 border transition-all duration-200 hover:shadow-xs hover:border-indigo-500/50 w-[320px] shrink-0 ${
                  isSelected 
                    ? "border-[#4f46e5] bg-[#6366f1]/5 shadow-xs" 
                    : "border-border bg-card"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                      Workspace Context
                    </span>
                    <h3 className="text-sm font-black text-foreground tracking-tight leading-snug truncate">
                      {ws.name}
                    </h3>
                  </div>
                  {/* Subtle color-coded active indicator dot */}
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 mt-1.5 transition-all duration-300 ${
                    isSelected ? "bg-[#4f46e5] animate-pulse-dot" : "bg-slate-300"
                  }`} />
                </div>
                
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed h-8 mb-4">
                  {ws.description || "No description provided."}
                </p>
                
                <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground/80 border-t border-border/40 pt-3">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-muted-foreground/70" />
                    {ws.memberCount} Team Members
                  </span>
                  <span className="uppercase text-[9px] tracking-wider text-muted-foreground/60">
                    {isSelected ? "Active" : "Select"}
                  </span>
                </div>
              </div>
            );
          })}
          {filteredWorkspaces.length === 0 && !isLoadingWs && (
            <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed border-border rounded-xl">
              No workspaces found matching that query.
            </div>
          )}
        </div>
      </div>

      {/* Osto Compliance Dashboard Metrics View */}
      {activeWorkspace && (
        <div className="space-y-6 border-t border-border pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">
                Compliance & Pipelines
              </span>
              <h2 className="text-lg font-black text-foreground tracking-tight">
                Continuously mapped readiness
              </h2>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 dark:text-indigo-400 dark:bg-indigo-950/30 dark:border-indigo-900/30 px-2 py-0.5 rounded-full select-none">
                UPI • Aadhaar • WMS
              </span>
              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 dark:text-emerald-400 dark:bg-emerald-950/30 dark:border-emerald-900/30 px-2.5 py-0.5 rounded-full select-none">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                evidence live
              </span>
            </div>
          </div>

          {/* Osto 3-Card Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 border-border/80 shadow-2xs hover:shadow-xs transition-shadow duration-200">
              <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                Active Pipelines
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-foreground tracking-tight leading-none">
                  {boards.length}
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  across active modules
                </span>
              </div>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-2.5">
                ready to allocate tasks
              </p>
            </Card>

            <Card className="p-5 border-border/80 shadow-2xs hover:shadow-xs transition-shadow duration-200">
              <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                Task Completion
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-foreground tracking-tight leading-none">
                  {completionRate}%
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  pulled from live boards
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground font-medium mt-2.5">
                {doneTasksCount} of {totalTasksCount} items archived
              </p>
            </Card>

            <Card className="p-5 border-border/80 shadow-2xs hover:shadow-xs transition-shadow duration-200">
              <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                Review Queue Backlogs
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-foreground tracking-tight leading-none">
                  {backlogCount}
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  unresolved items
                </span>
              </div>
              <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold mt-2.5">
                awaiting approval confirmation
              </p>
            </Card>
          </div>

          {/* Bottom Columns: Board Readiness & Evidence Queue */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Framework / Board Readiness */}
            <Card className="lg:col-span-2 p-5 border-border/80 shadow-2xs h-[360px] flex flex-col min-h-0 relative">
              <div className="flex items-center justify-between mb-5 pb-2 border-b border-border/50 shrink-0">
                <div>
                  <h3 className="text-sm font-bold text-foreground tracking-tight">Pipeline readiness</h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">live mapping • continuous</p>
                </div>
              </div>

              {isLoadingBoards ? (
                <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="h-10 bg-muted/40 animate-pulse rounded" />
                  ))}
                </div>
              ) : boards.length > 0 ? (
                <div className="relative flex-1 min-h-0">
                  <div className="space-y-2 h-full overflow-y-auto pr-1 pb-6 scrollbar-thin">
                    {boards.map((board) => {
                      const boardTasks = wsTasks.filter((t: any) => t.boardId === board.id);
                      const doneBoardTasks = boardTasks.filter((t: any) => t.status === "done").length;
                      const rate = boardTasks.length > 0 ? Math.round((doneBoardTasks / boardTasks.length) * 100) : 0;
                      
                      // Determine color based on completion rate
                      let barColor = "bg-[#4f46e5]"; // default indigo
                      if (rate >= 75) barColor = "bg-emerald-500";
                      else if (rate < 40) barColor = "bg-amber-500";

                      return (
                        <div
                          key={board.id}
                          onClick={() => router.push(`/board/${board.id}`)}
                          className="group relative flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/45 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all duration-200 cursor-pointer select-none pl-5"
                          title={`Click to open Kanban board for ${board.name}`}
                        >
                          {/* Dynamic left accent color strip matching the status */}
                          <span className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-r-md transition-all duration-300 opacity-0 group-hover:opacity-100 ${
                            rate >= 75 ? "bg-emerald-500" : rate < 40 ? "bg-amber-500" : "bg-indigo-500"
                          }`} />

                          {/* Title and Description */}
                          <div className="w-[48%] min-w-0 pr-4">
                            <span className="text-[12.5px] font-bold text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate block leading-tight">
                              {board.name}
                            </span>
                            <span className="text-[10.5px] text-muted-foreground truncate block mt-0.5">
                              {board.description || "Active sprint board."}
                            </span>
                          </div>

                          {/* Progress and Percent */}
                          <div className="flex-1 flex items-center gap-4 justify-end min-w-0">
                            {/* Progress track */}
                            <div className="h-1.5 w-full max-w-[180px] rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative border border-slate-200/30 dark:border-slate-700/30">
                              <div
                                style={{ width: `${rate}%` }}
                                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                              />
                            </div>
                            
                            {/* Percent & Action Arrow */}
                            <div className="flex items-center gap-1 min-w-[50px] justify-end shrink-0">
                              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 font-mono">
                                {rate}%
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all opacity-0 group-hover:opacity-100" />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* Premium visual fade out at the bottom of the scrollable container */}
                  <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent pointer-events-none z-10" />
                </div>
              ) : (
                <div className="text-center py-10 text-muted-foreground text-xs bg-muted/10 border border-dashed border-border rounded-xl flex-1 flex flex-col justify-center items-center">
                  No active boards in this workspace yet. Create one in the sidebar!
                </div>
              )}
            </Card>

            {/* Evidence Queue (Task Feed Stack) */}
            <Card className="lg:col-span-1 p-5 border-border/80 shadow-2xs h-[360px] flex flex-col min-h-0 relative">
              <div className="flex items-center justify-between mb-5 pb-2 border-b border-border/50 shrink-0">
                <div>
                  <h3 className="text-sm font-bold text-foreground tracking-tight">Evidence queue</h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">live control tracking</p>
                </div>
              </div>

              {isLoadingTasks ? (
                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="h-16 bg-muted/40 animate-pulse rounded" />
                  ))}
                </div>
              ) : wsTasks.length > 0 ? (
                <div className="relative flex-1 min-h-0">
                  <div className="space-y-2.5 h-full overflow-y-auto pr-1 pb-6 scrollbar-thin">
                    {wsTasks.slice(0, 15).map((task: any) => {
                      let badgeClass = "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/30 dark:text-slate-400 dark:border-slate-700/30";
                      let statusLabel = "todo";
                      let leftAccentClass = "bg-slate-300";
                      let hoverBorderClass = "hover:border-slate-300 hover:bg-slate-50/30 dark:hover:bg-slate-800/10";
                      
                      if (task.status === "done") {
                        badgeClass = "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/30";
                        statusLabel = "synced";
                        leftAccentClass = "bg-emerald-500";
                        hoverBorderClass = "hover:border-emerald-500/35 hover:bg-emerald-50/10 dark:hover:bg-emerald-950/5";
                      } else if (task.status === "review") {
                        badgeClass = "bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-900/30";
                        statusLabel = "review";
                        leftAccentClass = "bg-indigo-500";
                        hoverBorderClass = "hover:border-indigo-500/35 hover:bg-indigo-50/10 dark:hover:bg-indigo-950/5";
                      } else if (task.status === "in-progress") {
                        badgeClass = "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/30";
                        statusLabel = "pending";
                        leftAccentClass = "bg-amber-500";
                        hoverBorderClass = "hover:border-amber-500/35 hover:bg-amber-50/10 dark:hover:bg-amber-950/5";
                      }

                      return (
                        <div
                          key={task.id}
                          className={`relative p-3 border border-border/70 rounded-xl transition-all duration-200 cursor-pointer select-none pl-4.5 ${hoverBorderClass}`}
                          onClick={() => router.push(`/board/${task.boardId}`)}
                          title="Click to view task board"
                        >
                          {/* Small left indicator bar */}
                          <span className={`absolute left-0 top-3.5 bottom-3.5 w-1 rounded-r-md ${leftAccentClass}`} />

                          <div className="flex items-start justify-between gap-3 mb-1">
                            <span className="text-xs font-bold text-foreground truncate block flex-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {task.title}
                            </span>
                            <span className={`text-[9px] font-bold uppercase tracking-wider border px-2 py-0.5 rounded-full select-none shrink-0 ${badgeClass}`}>
                              {statusLabel}
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground line-clamp-1 leading-relaxed pr-2">
                            {task.description || "Operational control pipeline item."}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  {/* Premium visual fade out */}
                  <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent pointer-events-none z-10" />
                </div>
              ) : (
                <div className="text-center py-10 text-muted-foreground text-xs bg-muted/10 border border-dashed border-border rounded-xl flex-1 flex flex-col justify-center items-center">
                  Queue is empty. No tasks exist inside this workspace.
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Create Workspace dialog */}
      <Modal isOpen={isWsModalOpen} onClose={() => setIsWsModalOpen(false)} title="Create New Workspace">
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <Input
            label="Workspace Name"
            placeholder="e.g. Design Studio, Marketing Operations"
            value={wsName}
            onChange={(e) => setWsName(e.target.value)}
            error={wsError}
            required
            autoFocus
          />
          <Textarea
            label="Workspace Description"
            placeholder="Provide a brief summary of what this workspace handles."
            value={wsDesc}
            onChange={(e) => setWsDesc(e.target.value)}
            rows={3}
          />
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsWsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createWorkspaceMutation.isPending}>
              Create Workspace
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
