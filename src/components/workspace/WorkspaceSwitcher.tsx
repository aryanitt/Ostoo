"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Plus, Search, Check, FolderKanban } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { api } from "../../services/api";
import { Workspace } from "../../types";
import { Avatar } from "../ui/Avatar";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import { Button } from "../ui/Button";

export default function WorkspaceSwitcher() {
  const queryClient = useQueryClient();
  const { currentWorkspaceId, setCurrentWorkspaceId } = useWorkspaceStore();
  
  const [isOpen, setIsOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Create workspace form fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");

  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Fetch workspaces
  const { data: workspaces = [] } = useQuery<Workspace[]>({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await api.get("/workspaces");
      return res.data;
    }
  });

  const activeWorkspace = workspaces.find((w) => w.id === currentWorkspaceId) || workspaces[0];

  // Set default workspace if none selected
  useEffect(() => {
    if (!currentWorkspaceId && workspaces.length > 0) {
      setCurrentWorkspaceId(workspaces[0].id);
    }
  }, [workspaces, currentWorkspaceId, setCurrentWorkspaceId]);

  // Create Workspace Mutation
  const createWorkspaceMutation = useMutation({
    mutationFn: async (wsData: { name: string; description: string }) => {
      const res = await api.post("/workspaces", wsData);
      return res.data;
    },
    onSuccess: (newWs) => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      setCurrentWorkspaceId(newWs.id);
      setIsModalOpen(false);
      setName("");
      setDescription("");
      setFormError("");
    },
    onError: (err: any) => {
      setFormError(err.response?.data?.message || "Failed to create workspace");
    }
  });

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Workspace name is required");
      return;
    }
    createWorkspaceMutation.mutate({ name, description });
  };

  const filteredWorkspaces = workspaces.filter((w) =>
    w.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Switcher Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-card p-2 text-left shadow-sm hover:bg-accent/40 cursor-pointer select-none transition-all focus:outline-none focus:ring-1 focus:ring-ring"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar name={activeWorkspace?.name || "Workspace"} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider leading-none mb-0.5">Workspace</p>
            <p className="text-sm font-semibold truncate leading-none text-foreground">{activeWorkspace?.name || "Select Workspace"}</p>
          </div>
        </div>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" />
      </button>

      {/* Switcher Dropdown Panel */}
      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1 rounded-xl border border-border bg-card p-1.5 shadow-xl animate-scale-up max-h-[350px] flex flex-col">
          {/* Search Box */}
          <div className="relative flex items-center mb-1 px-2.5 py-1.5 border-b border-border">
            <Search className="absolute left-4 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search workspaces..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-transparent pl-7 pr-2 py-0.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>

          {/* Workspaces List */}
          <div className="flex-1 overflow-y-auto space-y-0.5 py-1">
            {filteredWorkspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => {
                  setCurrentWorkspaceId(ws.id);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors ${
                  ws.id === currentWorkspaceId ? "bg-accent/60 text-accent-foreground font-medium" : ""
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={ws.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm leading-tight text-foreground">{ws.name}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight truncate">{ws.memberCount} members</p>
                  </div>
                </div>
                {ws.id === currentWorkspaceId && <Check className="h-4 w-4 shrink-0 text-primary" />}
              </button>
            ))}
            {filteredWorkspaces.length === 0 && (
              <div className="py-4 text-center text-xs text-muted-foreground">No workspaces found</div>
            )}
          </div>

          {/* Create Workspace CTA */}
          <div className="border-t border-border pt-1.5 mt-1">
            <button
              onClick={() => {
                setIsModalOpen(true);
                setIsOpen(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-2.5 py-2 text-center text-xs font-semibold text-primary hover:bg-primary/5 hover:border-primary/30 transition-colors cursor-pointer focus:outline-none"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Workspace
            </button>
          </div>
        </div>
      )}

      {/* Creation Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Workspace">
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <Input
            label="Workspace Name"
            placeholder="e.g. Design Studio, Marketing Operations"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={formError}
            required
            autoFocus
          />
          <Textarea
            label="Workspace Description"
            placeholder="Provide a brief summary of what this workspace handles."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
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
export { WorkspaceSwitcher };
