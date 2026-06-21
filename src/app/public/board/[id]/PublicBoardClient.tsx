"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, Loader2, Sparkles, FolderKanban } from "lucide-react";
import { api } from "@/services/api";
import { Board, Task, Workspace } from "@/types";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { TaskFilters } from "@/components/task/TaskFilters";
interface PublicBoardClientProps {
  boardId: string;
}

export default function PublicBoardClient({ boardId }: PublicBoardClientProps) {
  // Fetch Public Board Details (does not need authentication interceptors headers)
  const { data: publicData, isLoading, isError } = useQuery<{
    board: Board;
    workspace: Workspace;
    tasks: Task[];
  }>({
    queryKey: ["public-board", boardId],
    queryFn: async () => {
      const res = await api.get(`/public/board/${boardId}`);
      return res.data;
    },
    enabled: !!boardId
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground select-none">
        <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
        <p className="text-xs text-muted-foreground animate-pulse font-semibold">Loading public dashboard share...</p>
      </div>
    );
  }

  if (isError || !publicData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-background text-foreground select-none">
        <FolderKanban className="h-12 w-12 text-muted-foreground mb-3 stroke-[1.2]" />
        <h2 className="text-base font-bold text-destructive mb-1">Public Share Expired or Not Found</h2>
        <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
          The public link you loaded is either incorrect, or this board share has been revoked by the workspace owner.
        </p>
      </div>
    );
  }

  const { board, tasks, workspace } = publicData;

  // Extract unique assignees from tasks for filters list
  const uniqueAssignees = Array.from(
    new Set(tasks.map((t) => t.assignee).filter((a) => a && a !== "Unassigned"))
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* JSON-LD Structured Data Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Project",
            "name": board.name,
            "description": board.description,
            "url": `https://workspaceflow.com/public/board/${board.id}`,
            "provider": {
              "@type": "Organization",
              "name": "WorkspaceFlow",
              "logo": "https://workspaceflow.com/logo.png"
            }
          })
        }}
      />

      {/* Public Header */}
      <header className="flex h-16 w-full items-center justify-between border-b border-border bg-card/65 backdrop-blur-md px-6 select-none shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow">
            <FolderKanban className="h-4.5 w-4.5" />
          </div>
          <span className="font-extrabold text-sm tracking-tight bg-gradient-to-r from-primary to-violet-400 bg-clip-text text-transparent">
            WorkspaceFlow
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-border" />
          <span className="text-xs font-semibold text-muted-foreground">Public Share</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full font-semibold">
          <Eye className="h-3.5 w-3.5" />
          Read-Only Mode
        </div>
      </header>

      {/* Board Information Area */}
      <div className="px-6 py-4 border-b border-border bg-card/10 flex flex-col gap-1 shrink-0">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold text-foreground tracking-tight leading-none">
            {board.name}
          </h1>
          <span className="text-[10px] text-muted-foreground bg-muted border border-border/80 px-2 py-0.5 rounded-full font-bold select-none leading-none">
            Workspace: {workspace.name}
          </span>
        </div>
        <p className="text-xs text-muted-foreground truncate leading-none">
          {board.description || "Shared Kanban project schedule."}
        </p>
      </div>

      {/* Filters Area */}
      <div className="px-6 pt-4 shrink-0">
        <TaskFilters boardId={board.id} assigneesList={uniqueAssignees} />
      </div>

      {/* Kanban Board Area (Read-Only) */}
      <div className="flex-1 min-h-0">
        <KanbanBoard board={board} initialTasks={tasks} isReadOnly={true} />
      </div>
    </div>
  );
}
export { PublicBoardClient };
