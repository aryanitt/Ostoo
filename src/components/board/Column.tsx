"use client";

import React, { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus, FolderPlus } from "lucide-react";
import { Column as ColumnType, Task } from "../../types";
import { TaskCard } from "../task/TaskCard";

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  onOpenDetails: (task: Task) => void;
  onAddTaskClick: (columnId: string) => void;
  isReadOnly?: boolean;
}

export default function Column({
  column,
  tasks,
  onOpenDetails,
  onAddTaskClick,
  isReadOnly = false
}: ColumnProps) {
  const { setNodeRef } = useDroppable({
    id: column.id
  });

  const taskIds = tasks.map((t) => t.id);

  return (
    <div className="flex flex-col w-full md:w-80 shrink-0 bg-muted/20 border border-border/80 rounded-xl max-h-[80vh] select-none p-3 shadow-2xs">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3 px-1.5 py-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-foreground tracking-tight">{column.name}</h3>
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground border border-border/40">
            {tasks.length}
          </span>
        </div>

        {/* Add task button quick trigger */}
        {!isReadOnly && (
          <button
            onClick={() => onAddTaskClick(column.id)}
            className="rounded-lg p-1 hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer transition-colors focus:outline-none"
            title={`Add task to ${column.name}`}
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Droppable Area / Cards List */}
      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto space-y-2.5 min-h-[150px] pr-1"
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onOpenDetails={onOpenDetails} isReadOnly={isReadOnly} />
          ))}
        </SortableContext>
        
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed border-border/50 rounded-xl bg-card/10 text-muted-foreground/60">
            <FolderPlus className="h-6 w-6 stroke-[1.2] mb-1 text-muted-foreground/40" />
            <span className="text-[10px] font-semibold">Drop or add tasks</span>
          </div>
        )}
      </div>
    </div>
  );
}
export { Column };
