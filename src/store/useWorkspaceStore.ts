import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WorkspaceState {
  currentWorkspaceId: string | null;
  searchQuery: string;
  setCurrentWorkspaceId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      currentWorkspaceId: "w-1", // engineering workspace default seed
      searchQuery: "",
      setCurrentWorkspaceId: (id) => set({ currentWorkspaceId: id }),
      setSearchQuery: (query) => set({ searchQuery: query })
    }),
    {
      name: "workspaceflow_workspace_context"
    }
  )
);
