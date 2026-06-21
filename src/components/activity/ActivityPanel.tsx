"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, RefreshCw, FilePlus2, FileEdit, Trash2, ArrowLeftRight, Activity } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { api } from "../../services/api";
import { Activity as ActivityType } from "../../types";

export default function ActivityPanel() {
  const { currentWorkspaceId } = useWorkspaceStore();

  // Poll activities every 10 seconds
  const { data: activities = [], isFetching } = useQuery<ActivityType[]>({
    queryKey: ["activities", currentWorkspaceId],
    queryFn: async () => {
      if (!currentWorkspaceId) return [];
      const res = await api.get(`/activities?workspaceId=${currentWorkspaceId}`);
      return res.data;
    },
    enabled: !!currentWorkspaceId,
    refetchInterval: 10000 // Poll every 10 seconds
  });

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case "CREATE":
        return <FilePlus2 className="h-4 w-4 text-emerald-500" />;
      case "UPDATE":
        return <FileEdit className="h-4 w-4 text-blue-500" />;
      case "DELETE":
        return <Trash2 className="h-4 w-4 text-rose-500" />;
      case "MOVE":
        return <ArrowLeftRight className="h-4 w-4 text-amber-500" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  // Helper for human-readable relative dates
  const formatRelativeTime = (isoString: string) => {
    try {
      const now = new Date();
      const past = new Date(isoString);
      const diffMs = now.getTime() - past.getTime();
      
      const seconds = Math.floor(diffMs / 1000);
      if (seconds < 60) return "just now";
      
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return `${minutes}m ago`;
      
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours}h ago`;
      
      const days = Math.floor(hours / 24);
      return `${days}d ago`;
    } catch (e) {
      return "recently";
    }
  };

  return (
    <aside className="w-full lg:w-80 shrink-0 border-l border-border bg-card/40 backdrop-blur-xs flex flex-col h-full select-none">
      {/* Panel Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Live Activity Feed</h3>
        </div>
        <div className="flex items-center gap-1.5">
          {isFetching && (
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Syncing
            </span>
          )}
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </div>

      {/* Feed List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activities.length > 0 ? (
          activities.map((act) => (
            <div
              key={act.id}
              className="flex gap-3 text-xs leading-relaxed border-b border-border/40 pb-3 last:border-0 last:pb-0 animate-fade-in"
            >
              {/* Event Icon wrapper */}
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card shadow-2xs">
                {getActionIcon(act.actionType)}
              </div>

              {/* Event log message */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">{act.userName}</p>
                <p className="text-muted-foreground mt-0.5">
                  {act.actionType === "MOVE" ? "Moved" : act.actionType === "CREATE" ? "Created" : act.actionType === "DELETE" ? "Deleted" : "Updated"}{" "}
                  <span className="font-medium text-foreground">{act.taskTitle}</span>
                </p>
                {act.details && (
                  <p className="text-[10px] font-mono text-muted-foreground/80 mt-1 bg-muted/40 border border-border/20 rounded px-1.5 py-0.5 w-fit">
                    {act.details}
                  </p>
                )}
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1.5">
                  <Clock className="h-3 w-3" />
                  <span>{formatRelativeTime(act.timestamp)}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <Clock className="h-8 w-8 stroke-[1.5] mb-2 text-muted-foreground/60" />
            <p className="text-xs font-semibold">No recent activity</p>
            <p className="text-[10px] text-muted-foreground/80 mt-1">Actions on board cards will sync here.</p>
          </div>
        )}
      </div>
    </aside>
  );
}
export { ActivityPanel };
