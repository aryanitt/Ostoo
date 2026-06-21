"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Calendar, User, Eye } from "lucide-react";
import { Task } from "../../types";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Avatar } from "../ui/Avatar";

interface TaskCardProps {
  task: Task;
  onOpenDetails: (task: Task) => void;
  isReadOnly?: boolean;
}

export default function TaskCard({ task, onOpenDetails, isReadOnly = false }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task.id,
    disabled: isReadOnly
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "High":
        return "danger";
      case "Medium":
        return "warning";
      case "Low":
        return "success";
      default:
        return "outline";
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
    return new Date(dateStr).toLocaleDateString("en-US", options);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!isReadOnly ? attributes : {})}
      {...(!isReadOnly ? listeners : {})}
      onClick={() => onOpenDetails(task)}
      className={`group relative outline-none select-none ${
        !isReadOnly ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      }`}
    >
      <Card
        className="p-4 border-border/80 hover:border-primary/50 bg-card hover:bg-accent/15 shadow-2xs hover:shadow-sm transition-all duration-200"
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          {/* Priority */}
          <Badge variant={getPriorityBadgeVariant(task.priority)} className="text-[10px] tracking-wide px-2 py-0">
            {task.priority}
          </Badge>

          {/* Action icon showing it can be viewed */}
          <div className="opacity-0 group-hover:opacity-100 text-muted-foreground p-1 shrink-0 transition-opacity" title="View details">
            <Eye className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Task Title */}
        <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-snug truncate mb-1.5">
          {task.title}
        </h4>

        {/* Task Description snippet */}
        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-4">
            {task.description}
          </p>
        )}

        {/* Card Footer: Due date + Assignee */}
        <div className="flex items-center justify-between border-t border-border/50 pt-3 text-[11px] text-muted-foreground">
          {/* Due date */}
          {task.dueDate ? (
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span className={new Date(task.dueDate).getTime() < Date.now() && task.status !== "done" ? "text-rose-500 font-semibold animate-pulse" : ""}>
                {formatDate(task.dueDate)}
              </span>
            </div>
          ) : (
            <div />
          )}

          {/* Assignee */}
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate max-w-[80px] hidden sm:inline">{task.assignee}</span>
            <Avatar name={task.assignee} size="sm" className="h-5 w-5 font-semibold text-[8px]" />
          </div>
        </div>
      </Card>
    </div>
  );
}
export { TaskCard };
