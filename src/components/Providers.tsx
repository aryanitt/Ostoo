"use client";

import React, { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useUIStore } from "../store/useUIStore";
import { useAuthStore } from "../store/useAuthStore";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 5000
          }
        }
      })
  );

  const theme = useUIStore((state) => state.theme);
  const setTheme = useUIStore((state) => state.setTheme);
  const checkSession = useAuthStore((state) => state.checkSession);
  const session = useAuthStore((state) => state.session);

  // Initialize theme on mount and verify login session expiration
  useEffect(() => {
    setTheme(theme);
    checkSession();
  }, [theme, setTheme, checkSession]);

  // Synchronize/force-update session name if it has an outdated admin name
  useEffect(() => {
    if (session?.user && session.user.email === "admin@workspaceflow.com" && session.user.name !== "Aryan gupta") {
      useAuthStore.setState({
        session: {
          ...session,
          user: {
            ...session.user,
            name: "Aryan gupta",
            avatarUrl: "AG"
          }
        }
      });
    }
  }, [session]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
