"use client";

import React, { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Share2, ArrowLeft, Loader2, Sparkles, Check, CheckCircle2 } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { api } from "@/services/api";
import { Board, Task } from "@/types";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { TaskFilters } from "@/components/task/TaskFilters";
import { Button } from "@/components/ui/Button";

interface BoardPageProps {
  params: Promise<{ id: string }>;
}

export default function BoardDetailPage({ params }: BoardPageProps) {
  const router = useRouter();
  const { id: boardId } = use(params);
  const { currentWorkspaceId } = useWorkspaceStore();

  const [copied, setCopied] = useState(false);

  // Fetch Board Details + Tasks
  const { data: boardData, isLoading, isError } = useQuery<{ board: Board; tasks: Task[] }>({
    queryKey: ["board", boardId],
    queryFn: async () => {
      const res = await api.get(`/board/${boardId}`);
      return res.data;
    },
    enabled: !!boardId
  });

  const handleShareBoard = () => {
    if (typeof window !== "undefined") {
      const shareUrl = `${window.location.origin}/public/board/${boardId}`;
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] bg-background text-foreground">
        <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
        <p className="text-xs text-muted-foreground animate-pulse font-semibold">Loading Kanban workspace details...</p>
      </div>
    );
  }

  if (isError || !boardData) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] text-center p-6 bg-background text-foreground select-none">
        <h2 className="text-base font-bold text-destructive mb-1">Board Not Found</h2>
        <p className="text-xs text-muted-foreground max-w-sm mb-6 leading-relaxed">
          The task board you are looking for does not exist or has been deleted from this workspace context.
        </p>
        <Button variant="outline" size="sm" onClick={() => router.push("/workspaces")} className="font-semibold text-xs cursor-pointer">
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Workspaces
        </Button>
      </div>
    );
  }

  const { board, tasks } = boardData;

  // Extract unique assignees from tasks for filters list
  const uniqueAssignees = Array.from(
    new Set(tasks.map((t) => t.assignee).filter((a) => a && a !== "Unassigned"))
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-background select-none overflow-hidden">
      {/* Board Header Section */}
      <div className="px-6 py-4 border-b border-border bg-card/20 backdrop-blur-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-lg font-bold text-foreground tracking-tight truncate leading-none">
              {board.name}
            </h1>
            <span className="flex items-center gap-1 text-[10px] font-semibold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full select-none leading-none">
              <Sparkles className="h-3 w-3" />
              Active
            </span>
          </div>
          <p className="text-xs text-muted-foreground truncate max-w-2xl leading-none">
            {board.description || "Kanban task tracking workspace."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleShareBoard}
            className={`font-bold text-xs h-9 cursor-pointer select-none transition-colors duration-200 ${
              copied
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/15"
                : ""
            }`}
          >
            {copied ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-1.5 text-emerald-500 animate-pulse" />
                Link Copied!
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4 mr-1.5" />
                Share View
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Task Filters Area */}
      <div className="px-6 pt-4 shrink-0">
        <TaskFilters boardId={board.id} assigneesList={uniqueAssignees} />
      </div>

      {/* Kanban Board Container */}
      <div className="flex-1 min-h-0">
        <KanbanBoard board={board} initialTasks={tasks} />
      </div>
    </div>
  );
}
export { BoardDetailPage };
