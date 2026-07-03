import { create } from "zustand";
import type { ChatSession, ProviderInfo } from "./types";

interface AppState {
  // Providers
  providers: ProviderInfo[];
  defaultProvider: string;
  selectedProvider: string;
  selectedModel: string;
  setProviders: (providers: ProviderInfo[], defaultProvider: string) => void;
  setSelectedProvider: (provider: string) => void;
  setSelectedModel: (model: string) => void;

  // Sessions
  sessions: ChatSession[];
  setSessions: (sessions: ChatSession[]) => void;
  addSession: (session: ChatSession) => void;
  updateSessionInList: (session: ChatSession) => void;
  removeSession: (id: string) => void;

  // Theme
  theme: "light" | "dark";
  toggleTheme: () => void;

  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Providers
  providers: [],
  defaultProvider: "openai",
  selectedProvider: "",
  selectedModel: "",
  setProviders: (providers, defaultProvider) => {
    const current = get();
    const prov =
      current.selectedProvider &&
      providers.find((p) => p.provider === current.selectedProvider)
        ? current.selectedProvider
        : defaultProvider;
    const provDef = providers.find((p) => p.provider === prov);
    const model =
      current.selectedModel && provDef?.models.includes(current.selectedModel)
        ? current.selectedModel
        : provDef?.default_model || "";
    set({
      providers,
      defaultProvider,
      selectedProvider: prov,
      selectedModel: model,
    });
  },
  setSelectedProvider: (provider) => {
    const provDef = get().providers.find((p) => p.provider === provider);
    set({
      selectedProvider: provider,
      selectedModel: provDef?.default_model || "",
    });
  },
  setSelectedModel: (model) => set({ selectedModel: model }),

  // Sessions
  sessions: [],
  setSessions: (sessions) => set({ sessions }),
  addSession: (session) =>
    set((s) => ({ sessions: [session, ...s.sessions] })),
  updateSessionInList: (session) =>
    set((s) => ({
      sessions: s.sessions.map((x) => (x.id === session.id ? session : x)),
    })),
  removeSession: (id) =>
    set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),

  // Theme
  theme:
    typeof window !== "undefined" &&
    localStorage.getItem("sr-theme") === "light"
      ? "light"
      : "dark",
  toggleTheme: () =>
    set((s) => {
      const next = s.theme === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") localStorage.setItem("sr-theme", next);
      return { theme: next };
    }),

  // Sidebar
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
