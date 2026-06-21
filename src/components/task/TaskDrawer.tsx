"use client";

import React, { useEffect, useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Trash2, 
  Calendar, 
  User, 
  AlignLeft, 
  FileText, 
  ChevronDown, 
  Edit3, 
  History, 
  ShieldAlert, 
  Kanban 
} from "lucide-react";
import { Task, Column, Activity } from "../../types";
import { api } from "../../services/api";
import { Drawer } from "../ui/Drawer";
import { Button } from "../ui/Button";

interface TaskDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  boardId: string;
  columns: Column[];
  isReadOnly?: boolean;
}

// ==========================================
// REDESIGNED SIDEBAR HELPER MOLECULES
// ==========================================

const getStatusIcon = (statusName: string) => {
  const name = statusName.toLowerCase();
  if (name.includes("todo")) {
    return <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-500 shrink-0" />;
  }
  if (name.includes("progress")) {
    return (
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
      </span>
    );
  }
  if (name.includes("done") || name.includes("complete")) {
    return <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />;
  }
  if (name.includes("review") || name.includes("qa")) {
    return <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />;
  }
  return <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />;
};

const getPriorityBadge = (priorityVal: string) => {
  const val = priorityVal.toLowerCase();
  let badgeClass = "badge-low";
  if (val === "high") badgeClass = "badge-high";
  if (val === "medium") badgeClass = "badge-medium";

  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${badgeClass}`}>
      {priorityVal}
    </span>
  );
};

const getInitials = (name: string) => {
  if (!name || name === "Unassigned") return "?";
  const parts = name.split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
};

const getAssigneeAvatar = (name: string) => {
  if (!name || name === "Unassigned") {
    return (
      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center text-[10px] font-medium border border-border">
        <User className="h-2.5 w-2.5" />
      </span>
    );
  }
  const initials = getInitials(name);
  const colors = [
    "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    "bg-blue-500/10 text-blue-600 border-blue-500/20",
    "bg-purple-500/10 text-purple-600 border-purple-500/20",
    "bg-amber-500/10 text-amber-600 border-amber-500/20",
    "bg-rose-500/10 text-rose-600 border-rose-500/20"
  ];
  const index = name.length % colors.length;
  const colorClass = colors[index];
  return (
    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold border ${colorClass}`}>
      {initials}
    </span>
  );
};

interface CustomDropdownProps {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
  renderSelected: (value: string) => React.ReactNode;
  renderOption: (option: { label: string; value: string }) => React.ReactNode;
}

function CustomDropdown({
  label,
  icon,
  value,
  options,
  onChange,
  disabled = false,
  renderSelected,
  renderOption
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="w-full relative space-y-1.5" ref={containerRef}>
      <label className="osto-label text-[10px] text-muted-foreground flex items-center gap-1.5 select-none font-medium">
        {icon}
        {label}
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`flex h-10 w-full items-center justify-between rounded-lg border border-border bg-card px-3.5 py-2 text-sm hover:bg-muted/30 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50 select-none text-left cursor-pointer transition-all duration-200 outline-none`}
        >
          <div className="flex items-center gap-2 overflow-hidden">
            {renderSelected(value)}
          </div>
          <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-border bg-card p-1 shadow-lg animate-scale-up">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`flex w-full items-center gap-2 px-3 py-2.5 text-sm rounded-md hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors text-left ${
                opt.value === value ? "bg-accent text-accent-foreground font-medium" : ""
              }`}
            >
              {renderOption(opt)}
            </button>
          ))}
          {options.length === 0 && (
            <div className="px-3 py-2 text-sm text-muted-foreground text-center">No options available</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TaskDrawer({
  isOpen,
  onClose,
  task,
  boardId,
  columns,
  isReadOnly = false
}: TaskDrawerProps) {
  const queryClient = useQueryClient();

  // Form fields state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [formError, setFormError] = useState("");

  // Sync state with selected task
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setStatus(task.status);
      setPriority(task.priority);
      setAssignee(task.assignee || "Unassigned");
      setDueDate(task.dueDate || new Date().toISOString().split("T")[0]);
      setFormError("");
    }
  }, [task]);

  // Fetch activities to construct the timeline
  const { data: activities = [] } = useQuery<Activity[]>({
    queryKey: ["activities"],
    queryFn: async () => {
      const res = await api.get("/activities");
      return res.data;
    },
    enabled: isOpen
  });

  // Filter activities relating to this task
  const taskActivities = activities.filter(
    (act) => act.taskTitle === task?.title || act.details.includes(task?.title || "")
  );

  // Update Task Mutation
  const updateTaskMutation = useMutation({
    mutationFn: async (updatedData: Partial<Task>) => {
      if (!task) return null;
      const res = await api.patch(`/task/${task.id}`, updatedData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      onClose();
    },
    onError: (err: any) => {
      setFormError(err.response?.data?.message || "Failed to update task");
    }
  });

  // Delete Task Mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async () => {
      if (!task) return null;
      const res = await api.delete(`/task/${task.id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      onClose();
    }
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Task title is required");
      return;
    }
    updateTaskMutation.mutate({
      title,
      description,
      status,
      priority: priority as any,
      assignee,
      dueDate
    });
  };

  if (!task) return null;

  const priorityOptions = [
    { label: "Low Priority", value: "Low" },
    { label: "Medium Priority", value: "Medium" },
    { label: "High Priority", value: "High" }
  ];

  const assigneeOptions = [
    { label: "Aryan gupta", value: "Aryan gupta" },
    { label: "Anjali Nair", value: "Anjali Nair" },
    { label: "Aditya Patel", value: "Aditya Patel" },
    { label: "Priya Rao", value: "Priya Rao" },
    { label: "Vikram Singh", value: "Vikram Singh" },
    { label: "Meera Iyer", value: "Meera Iyer" },
    { label: "Unassigned", value: "Unassigned" }
  ];

  const columnOptions = columns.map((col) => ({
    label: col.name,
    value: col.id
  }));

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={isReadOnly ? "Task Details (Read Only)" : "Edit Task Details"}>
      <form onSubmit={handleSave} className="space-y-6 select-none">
        {/* Title Input */}
        <div className="space-y-1.5">
          <label className="osto-label text-[10px] text-muted-foreground flex items-center gap-1.5 select-none font-medium">
            <Edit3 className="h-3.5 w-3.5" />
            Task Title
          </label>
          <div className="relative">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isReadOnly}
              required
              placeholder="Enter task title..."
              className="w-full bg-card hover:bg-muted/30 focus:bg-card border border-border focus:border-primary/50 rounded-lg px-3.5 py-2.5 text-base font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200 outline-none"
            />
          </div>
          {formError && (
            <span className="text-xs font-medium text-destructive mt-1 block">
              {formError}
            </span>
          )}
        </div>

        {/* Description Input */}
        <div className="space-y-1.5">
          <label className="osto-label text-[10px] text-muted-foreground flex items-center gap-1.5 select-none font-medium">
            <AlignLeft className="h-3.5 w-3.5" />
            Description
          </label>
          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isReadOnly}
              rows={4}
              placeholder="Describe the task instructions..."
              className="w-full bg-card hover:bg-muted/30 focus:bg-card border border-border focus:border-primary/50 rounded-lg px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200 outline-none resize-none"
            />
          </div>
        </div>

        {/* Metas Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border pt-5">
          <CustomDropdown
            label="Column Status"
            icon={<Kanban className="h-3.5 w-3.5 text-muted-foreground" />}
            value={status}
            onChange={setStatus}
            options={columnOptions}
            disabled={isReadOnly}
            renderSelected={(val) => {
              const col = columns.find((c) => c.id === val);
              const name = col ? col.name : val;
              return (
                <div className="flex items-center gap-2 text-foreground font-medium text-sm">
                  {getStatusIcon(name)}
                  <span className="truncate">{name}</span>
                </div>
              );
            }}
            renderOption={(opt) => (
              <div className="flex items-center gap-2">
                {getStatusIcon(opt.label)}
                <span>{opt.label}</span>
              </div>
            )}
          />

          <CustomDropdown
            label="Priority Level"
            icon={<ShieldAlert className="h-3.5 w-3.5 text-muted-foreground" />}
            value={priority}
            onChange={setPriority}
            options={priorityOptions}
            disabled={isReadOnly}
            renderSelected={(val) => getPriorityBadge(val)}
            renderOption={(opt) => getPriorityBadge(opt.value)}
          />

          <CustomDropdown
            label="Assignee"
            icon={<User className="h-3.5 w-3.5 text-muted-foreground" />}
            value={assignee}
            onChange={setAssignee}
            options={assigneeOptions}
            disabled={isReadOnly}
            renderSelected={(val) => (
              <div className="flex items-center gap-2 text-foreground font-medium text-sm overflow-hidden font-sans">
                {getAssigneeAvatar(val)}
                <span className="truncate">{val}</span>
              </div>
            )}
            renderOption={(opt) => (
              <div className="flex items-center gap-2 font-sans">
                {getAssigneeAvatar(opt.value)}
                <span>{opt.label}</span>
              </div>
            )}
          />

          <div className="space-y-1.5">
            <label className="osto-label text-[10px] text-muted-foreground flex items-center gap-1.5 select-none font-medium font-sans">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              Due Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={isReadOnly}
                className="flex h-10 w-full rounded-lg border border-border bg-card px-3.5 py-2 text-sm hover:bg-muted/30 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50 select-none text-left cursor-pointer transition-all duration-200 outline-none text-foreground font-medium"
              />
            </div>
          </div>
        </div>

        {/* Timeline activity list */}
        <div className="border-t border-border pt-5 space-y-3">
          <h3 className="osto-label text-[10px] text-muted-foreground flex items-center gap-1.5 select-none font-semibold uppercase tracking-wider">
            <History className="h-3.5 w-3.5 text-primary" />
            Task Activity Timeline
          </h3>

          <div className="max-h-[220px] overflow-y-auto pr-1">
            {taskActivities.length > 0 ? (
              <div className="relative pl-6 space-y-5 py-2 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-border/60">
                {taskActivities.map((act) => (
                  <div key={act.id} className="relative group/timeline-item">
                    {/* Node dot with hover animations */}
                    <div className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-card border-2 border-primary/60 group-hover/timeline-item:border-primary transition-colors duration-200" />
                    
                    <div className="text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">{act.userName}</span>
                        <span className="text-[10px] font-mono text-muted-foreground/75 bg-muted px-1.5 py-0.5 rounded-md select-none shrink-0">
                          {new Date(act.timestamp).toLocaleDateString()} at{" "}
                          {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-muted-foreground leading-relaxed pr-2">{act.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 px-4 border border-dashed border-border rounded-lg bg-muted/10 text-center select-none animate-fade-in font-sans">
                <div className="p-2.5 bg-muted/40 dark:bg-muted/10 rounded-full text-muted-foreground/60 mb-2">
                  <FileText className="h-4 w-4" />
                </div>
                <p className="text-xs font-semibold text-muted-foreground">No Activity Recorded</p>
                <p className="text-[10px] text-muted-foreground/60 mt-0.5 max-w-[200px]">Changes to this task will be logged in the audit trail.</p>
              </div>
            )}
          </div>
        </div>

        {/* Buttons drawer footer */}
        {!isReadOnly && (
          <div className="flex items-center justify-between border-t border-border pt-5 gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                if (confirm("Are you sure you want to delete this task?")) {
                  deleteTaskMutation.mutate();
                }
              }}
              isLoading={deleteTaskMutation.isPending}
              className="h-10 w-10 text-destructive/70 hover:text-destructive hover:bg-destructive/10 rounded-lg shrink-0 cursor-pointer transition-all duration-200"
              title="Delete Task"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <div className="flex gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="px-4 py-2 border-border hover:bg-muted/40 transition-colors"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                isLoading={updateTaskMutation.isPending}
                className="px-5 font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm hover:shadow-md transition-all duration-200"
              >
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </form>
    </Drawer>
  );
}

export { TaskDrawer };
