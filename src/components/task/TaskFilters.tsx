"use client";

import React from "react";
import { Search, SlidersHorizontal, RotateCcw, X } from "lucide-react";
import { useUIStore } from "../../store/useUIStore";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { Button } from "../ui/Button";

interface TaskFiltersProps {
  boardId: string;
  assigneesList: string[];
}

export default function TaskFilters({ boardId, assigneesList }: TaskFiltersProps) {
  const queryClient = useQueryClient();
  const { filters, setFilters, resetFilters, undoStack, popUndo } = useUIStore();

  const isFiltered = filters.priority !== null || filters.assignee !== null || filters.searchQuery !== "";

  // Mutation to undo movement
  const undoMutation = useMutation({
    mutationFn: async ({ taskId, toStatus }: { taskId: string; toStatus: string }) => {
      const res = await api.patch(`/task/${taskId}`, { status: toStatus });
      return res.data;
    },
    onSuccess: () => {
      // Invalidate both board details and activities feed
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
    }
  });

  const handleUndo = () => {
    const lastMove = popUndo();
    if (!lastMove) return;
    undoMutation.mutate({
      taskId: lastMove.taskId,
      // We want to move it BACK to fromStatus
      toStatus: lastMove.fromStatus
    });
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border p-4 rounded-xl shadow-xs select-none">
      {/* Search and Filters Selection */}
      <div className="flex flex-wrap items-center gap-3 flex-1">
        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter tasks by title..."
            value={filters.searchQuery}
            onChange={(e) => setFilters({ searchQuery: e.target.value })}
            className="h-10 w-full pl-9 pr-4 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* Priority Select */}
        <select
          value={filters.priority || ""}
          onChange={(e) => setFilters({ priority: e.target.value ? e.target.value : null })}
          className="h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
        >
          <option value="">All Priorities</option>
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>

        {/* Assignee Select */}
        <select
          value={filters.assignee || ""}
          onChange={(e) => setFilters({ assignee: e.target.value ? e.target.value : null })}
          className="h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
        >
          <option value="">All Assignees</option>
          {assigneesList.map((assignee) => (
            <option key={assignee} value={assignee}>
              {assignee}
            </option>
          ))}
        </select>

        {/* Reset Filter Button */}
        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="h-9 text-muted-foreground hover:text-foreground hover:bg-muted font-semibold"
          >
            <X className="h-4 w-4 mr-1.5" />
            Clear
          </Button>
        )}
      </div>

      {/* Right side: Undo button */}
      <div className="flex items-center gap-2">
        {undoStack.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleUndo}
            isLoading={undoMutation.isPending}
            className="border-dashed hover:border-solid hover:bg-primary/5 transition-all text-xs font-semibold cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Undo Move ({undoStack.length})
          </Button>
        )}
      </div>
    </div>
  );
}
export { TaskFilters };
