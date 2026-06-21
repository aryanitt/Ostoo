"use client";

import React, { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  closestCorners
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, LayoutGrid, EyeOff } from "lucide-react";
import { Board, Task, Column as ColumnType } from "../../types";
import { api } from "../../services/api";
import { Column } from "./Column";
import { TaskCard } from "../task/TaskCard";
import { TaskDrawer } from "../task/TaskDrawer";
import { useUIStore } from "../../store/useUIStore";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Textarea } from "../ui/Textarea";
import { Select } from "../ui/Select";

interface KanbanBoardProps {
  board: Board;
  initialTasks: Task[];
  isReadOnly?: boolean;
}

export default function KanbanBoard({ board, initialTasks, isReadOnly = false }: KanbanBoardProps) {
  const queryClient = useQueryClient();
  const pushUndo = useUIStore((state) => state.pushUndo);
  const filters = useUIStore((state) => state.filters);
  
  // DnD state
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // Modal / Drawer state
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
  const [newColumnName, setNewColumnName] = useState("");
  const [colError, setColError] = useState("");

  // Quick Task Creation state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskPriority, setTaskPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [taskAssignee, setTaskAssignee] = useState("Unassigned");
  const [targetColumnId, setTargetColumnId] = useState("todo");

  // Sync tasks when initialTasks props change
  React.useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  // Setup sensors (Pointer & Touch friendly)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8 // threshold to start dragging, lets clicks register safely
      }
    })
  );

  // Update Task Column Mutation (with Optimistic Updates)
  const moveTaskMutation = useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: string }) => {
      const res = await api.patch(`/task/${taskId}`, { status });
      return res.data;
    },
    onMutate: async ({ taskId, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["board", board.id] });

      // Snapshot previous board details
      const previousData = queryClient.getQueryData<{ board: Board; tasks: Task[] }>([
        "board",
        board.id
      ]);

      // Optimistically update tasks cache
      if (previousData) {
        const updatedTasks = previousData.tasks.map((t) =>
          t.id === taskId ? { ...t, status, updatedAt: new Date().toISOString() } : t
        );
        queryClient.setQueryData(["board", board.id], {
          ...previousData,
          tasks: updatedTasks
        });
      }

      return { previousData };
    },
    onError: (err, variables, context) => {
      // Rollback cache if mutation fails
      if (context?.previousData) {
        queryClient.setQueryData(["board", board.id], context.previousData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", board.id] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
    }
  });

  // Add Column Mutation (patch board columns, not create new board)
  const addColumnMutation = useMutation({
    mutationFn: async (updatedCols: ColumnType[]) => {
      const res = await api.patch(`/board/${board.id}/columns`, {
        columns: updatedCols
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", board.id] });
      queryClient.invalidateQueries({ queryKey: ["boards"] });
      setIsColumnModalOpen(false);
      setNewColumnName("");
    }
  });

  // Create Task Mutation
  const createTaskMutation = useMutation({
    mutationFn: async (taskData: any) => {
      const res = await api.post("/task", taskData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", board.id] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      setIsTaskModalOpen(false);
      setTaskTitle("");
      setTaskDesc("");
      setTaskPriority("Medium");
      setTaskAssignee("Unassigned");
    }
  });

  // DnD Event Handlers
  const handleDragStart = (e: DragStartEvent) => {
    if (isReadOnly) return;
    const task = tasks.find((t) => t.id === e.active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (e: DragOverEvent) => {
    if (isReadOnly) return;
    const { active, over } = e;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    // Check if dragging over a column directly or another card
    const isActiveCard = tasks.some((t) => t.id === activeId);
    const isOverCard = tasks.some((t) => t.id === overId);
    const isOverColumn = board.columns.some((c) => c.id === overId);

    if (!isActiveCard) return;

    // Col hopping: Card dropped over another Card in a different column
    if (isOverCard) {
      const activeCard = tasks.find((t) => t.id === activeId)!;
      const overCard = tasks.find((t) => t.id === overId)!;

      if (activeCard.status !== overCard.status) {
        setTasks((prev) => {
          const activeIndex = prev.findIndex((t) => t.id === activeId);
          const overIndex = prev.findIndex((t) => t.id === overId);
          
          const updated = [...prev];
          updated[activeIndex] = { ...activeCard, status: overCard.status };
          return arrayMove(updated, activeIndex, overIndex);
        });
      }
    }

    // Col hopping: Card dropped over a Column directly
    if (isOverColumn) {
      const activeCard = tasks.find((t) => t.id === activeId)!;
      if (activeCard.status !== overId) {
        setTasks((prev) => {
          const activeIndex = prev.findIndex((t) => t.id === activeId);
          const updated = [...prev];
          updated[activeIndex] = { ...activeCard, status: overId as string };
          return updated;
        });
      }
    }
  };

  const handleDragEnd = (e: DragEndEvent) => {
    if (isReadOnly) return;
    const { active, over } = e;
    setActiveTask(null);
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeCard = tasks.find((t) => t.id === activeId);
    if (!activeCard) return;

    // Determine final status
    let finalStatus = activeCard.status;
    const isOverColumn = board.columns.some((c) => c.id === overId);
    const isOverCard = tasks.find((t) => t.id === overId);

    if (isOverColumn) {
      finalStatus = overId as string;
    } else if (isOverCard) {
      finalStatus = isOverCard.status;
    }

    // Capture task coordinates back in list
    const originalTask = initialTasks.find((t) => t.id === activeId);
    const originalStatus = originalTask?.status || "todo";

    if (finalStatus !== originalStatus) {
      // Push state to Undo queue
      pushUndo(activeCard.id, originalStatus, finalStatus);
      // Fire backend request
      moveTaskMutation.mutate({ taskId: activeCard.id, status: finalStatus });
    } else {
      // Reorder inside the same column (reset tasks visual layout if local order is changed)
      queryClient.invalidateQueries({ queryKey: ["board", board.id] });
    }
  };

  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColumnName.trim()) return;
    const colId = newColumnName.toLowerCase().replace(/\s+/g, "-");
    
    // Check duplication
    if (board.columns.some((c) => c.id === colId)) {
      setColError("A column with that name already exists");
      return;
    }

    const updatedCols = [...board.columns, { id: colId, name: newColumnName }];
    addColumnMutation.mutate(updatedCols);
  };

  const triggerAddTask = (colId: string) => {
    setTargetColumnId(colId);
    setIsTaskModalOpen(true);
  };

  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    createTaskMutation.mutate({
      boardId: board.id,
      title: taskTitle,
      description: taskDesc,
      status: targetColumnId,
      priority: taskPriority,
      assignee: taskAssignee,
      dueDate: new Date().toISOString().split("T")[0]
    });
  };

  const getFilteredTasks = (colId: string) => {
    return tasks
      .filter((t) => t.status === colId)
      .filter((t) => {
        if (!filters.searchQuery) return true;
        return t.title.toLowerCase().includes(filters.searchQuery.toLowerCase());
      })
      .filter((t) => {
        if (!filters.priority) return true;
        return t.priority === filters.priority;
      })
      .filter((t) => {
        if (!filters.assignee) return true;
        return t.assignee === filters.assignee;
      });
  };

  return (
    <div className="flex-1 flex flex-col h-full select-none overflow-hidden">
      {/* Read-Only Banner */}
      {isReadOnly && (
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border-b border-indigo-500/20 text-indigo-400 text-xs font-semibold select-none">
          <EyeOff className="h-4 w-4" />
          You are viewing a read-only shareable layout of this board. Modifications are disabled.
        </div>
      )}

      {/* Columns Scroll Area */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-x-auto p-4 flex gap-4 items-start min-h-0">
          {board.columns.map((col) => (
            <Column
              key={col.id}
              column={col}
              tasks={getFilteredTasks(col.id)}
              onOpenDetails={(task) => {
                setSelectedTask(task);
                setIsDrawerOpen(true);
              }}
              onAddTaskClick={triggerAddTask}
              isReadOnly={isReadOnly}
            />
          ))}

          {/* Add Column CTA (Hidden in read-only) */}
          {!isReadOnly && (
            <button
              onClick={() => setIsColumnModalOpen(true)}
              className="flex w-80 shrink-0 h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-border hover:border-primary/50 hover:bg-card/40 text-sm font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-all focus:outline-none"
            >
              <Plus className="h-4 w-4" />
              Add Custom Column
            </button>
          )}
        </div>

        {/* Drag Overlay animation element */}
        <DragOverlay>
          {activeTask ? (
            <div className="rotate-2 scale-105 shadow-xl opacity-90 border border-primary/45 rounded-xl overflow-hidden">
              <TaskCard task={activeTask} onOpenDetails={() => {}} isReadOnly={isReadOnly} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Task Drawer Edit Popup */}
      <TaskDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        task={selectedTask}
        boardId={board.id}
        columns={board.columns}
        isReadOnly={isReadOnly}
      />

      {/* Column creation modal */}
      <Modal isOpen={isColumnModalOpen} onClose={() => setIsColumnModalOpen(false)} title="Add Custom Column">
        <form onSubmit={handleAddColumn} className="space-y-4">
          <Input
            label="Column Name"
            placeholder="e.g. In Review, QA Verified, Backlog"
            value={newColumnName}
            onChange={(e) => {
              setNewColumnName(e.target.value);
              setColError("");
            }}
            error={colError}
            required
            autoFocus
          />
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsColumnModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={addColumnMutation.isPending}>
              Create Column
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Task creation modal */}
      <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title="Create Quick Task">
        <form onSubmit={handleCreateTaskSubmit} className="space-y-4">
          <Input
            label="Task Title"
            placeholder="What needs to be done?"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            required
            autoFocus
          />
          <Textarea
            label="Task Description"
            placeholder="Add detailed task notes..."
            value={taskDesc}
            onChange={(e) => setTaskDesc(e.target.value)}
            rows={3}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority"
              value={taskPriority}
              onValueChange={(val: any) => setTaskPriority(val)}
              options={[
                { label: "Low Priority", value: "Low" },
                { label: "Medium Priority", value: "Medium" },
                { label: "High Priority", value: "High" }
              ]}
            />
            <Select
              label="Assignee"
              value={taskAssignee}
              onValueChange={(val) => setTaskAssignee(val)}
              options={[
                { label: "Aryan gupta", value: "Aryan gupta" },
                { label: "Anjali Nair", value: "Anjali Nair" },
                { label: "Aditya Patel", value: "Aditya Patel" },
                { label: "Priya Rao", value: "Priya Rao" },
                { label: "Vikram Singh", value: "Vikram Singh" },
                { label: "Meera Iyer", value: "Meera Iyer" },
                { label: "Unassigned", value: "Unassigned" }
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createTaskMutation.isPending}>
              Create Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export { KanbanBoard };
