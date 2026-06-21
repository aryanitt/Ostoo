import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AuthSession } from "../types";
import { api } from "../services/api";

interface AuthState {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post("/auth/login", { email, password });
          const sessionData: AuthSession = response.data;
          set({
            session: sessionData,
            isAuthenticated: true,
            isLoading: false,
            error: null
          });
          return true;
        } catch (err: any) {
          const errMsg = err.response?.data?.message || "Authentication failed";
          set({ error: errMsg, isLoading: false, isAuthenticated: false });
          return false;
        }
      },

      logout: () => {
        set({ session: null, isAuthenticated: false, error: null });
      },

      checkSession: () => {
        const { session } = get();
        if (!session) return;

        // Check if token has expired
        const now = new Date();
        const expiry = new Date(session.expiresAt);
        if (now >= expiry) {
          // Token expired! Log out
          set({ session: null, isAuthenticated: false, error: "Session expired. Please log in again." });
        }
      }
    }),
    {
      name: "workspaceflow_auth",
      partialize: (state) => ({
        session: state.session,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);
