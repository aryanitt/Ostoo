import { create } from "zustand";

interface UndoItem {
  taskId: string;
  fromStatus: string;
  toStatus: string;
}

interface TaskFilters {
  priority: string | null; // "Low" | "Medium" | "High" | null
  assignee: string | null;
  searchQuery: string;
}

interface UIState {
  sidebarExpanded: boolean;
  commandPaletteOpen: boolean;
  theme: "light" | "dark";
  filters: TaskFilters;
  undoStack: UndoItem[];
  
  toggleSidebar: () => void;
  setSidebarExpanded: (expanded: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  
  setFilters: (filters: Partial<TaskFilters>) => void;
  resetFilters: () => void;
  
  pushUndo: (taskId: string, fromStatus: string, toStatus: string) => void;
  popUndo: () => UndoItem | undefined;
  clearUndo: () => void;
}

export const useUIStore = create<UIState>()((set, get) => ({
  sidebarExpanded: true,
  commandPaletteOpen: false,
  theme: "light", // Osto is light-mode first
  filters: {
    priority: null,
    assignee: null,
    searchQuery: ""
  },
  undoStack: [],

  toggleSidebar: () => set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
  setSidebarExpanded: (expanded) => set({ sidebarExpanded: expanded }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  
  toggleTheme: () => {
    const nextTheme = get().theme === "light" ? "dark" : "light";
    get().setTheme(nextTheme);
  },
  
  setTheme: (theme) => {
    if (typeof window !== "undefined") {
      const root = window.document.documentElement;
      if (theme === "dark") {
        root.classList.add("dark");
        root.style.colorScheme = "dark";
      } else {
        root.classList.remove("dark");
        root.style.colorScheme = "light";
      }
    }
    set({ theme });
  },

  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters }
  })),

  resetFilters: () => set({
    filters: { priority: null, assignee: null, searchQuery: "" }
  }),

  pushUndo: (taskId, fromStatus, toStatus) => set((state) => ({
    // Keep undo stack limited to top 15 movements
    undoStack: [{ taskId, fromStatus, toStatus }, ...state.undoStack].slice(0, 15)
  })),

  popUndo: () => {
    const stack = get().undoStack;
    if (stack.length === 0) return undefined;
    const item = stack[0];
    set({ undoStack: stack.slice(1) });
    return item;
  },

  clearUndo: () => set({ undoStack: [] })
}));
export type { TaskFilters, UndoItem };
