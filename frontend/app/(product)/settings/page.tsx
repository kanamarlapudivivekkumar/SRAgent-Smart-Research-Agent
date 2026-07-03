"use client";

import { useAppStore } from "@/lib/store";
import { User, Cpu, Monitor, Keyboard, CheckCircle2, XCircle, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const providers = useAppStore((s) => s.providers);
  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const selectedModel = useAppStore((s) => s.selectedModel);
  const setSelectedProvider = useAppStore((s) => s.setSelectedProvider);
  const setSelectedModel = useAppStore((s) => s.setSelectedModel);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  const currentProvider = providers.find((p) => p.provider === selectedProvider);

  return (
    <div className="h-full overflow-y-auto bg-background pb-12">
      <div className="max-w-3xl mx-auto px-4 py-8 md:px-8 space-y-10">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-primary mb-2">Settings</h1>
          <p className="text-muted text-sm">
            Manage your models, integrations, and workspace preferences.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">

          {/* Internal Navigation/Sidebar (Static for now) */}
          <nav className="hidden md:flex flex-col space-y-1">
            <button className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg bg-secondary text-primary">
              <User size={16} /> Account
            </button>
            <button className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-muted hover:bg-secondary hover:text-primary transition-colors">
              <Cpu size={16} /> AI Models
            </button>
            <button className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-muted hover:bg-secondary hover:text-primary transition-colors">
              <Monitor size={16} /> Appearance
            </button>
            <button className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-muted hover:bg-secondary hover:text-primary transition-colors">
              <Keyboard size={16} /> Shortcuts
            </button>
          </nav>

          <div className="space-y-8">
            {/* Account Card */}
            <section className="rounded-2xl border border-border bg-secondary overflow-hidden">
              <div className="px-6 py-5 border-b border-border/50 bg-secondary/50 flex items-center gap-2">
                <User size={18} className="text-muted" />
                <h2 className="text-[15px] font-semibold text-primary">Account</h2>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-primary mb-1">Subscription Plan</h3>
                    <p className="text-xs text-muted">You are currently using the default local plan.</p>
                  </div>
                  <div className="text-xs font-semibold px-2.5 py-1 rounded bg-accent-blue/10 text-accent-blue">
                    Pro Active
                  </div>
                </div>
              </div>
            </section>

            {/* Models Card */}
            <section className="rounded-2xl border border-border bg-secondary overflow-hidden">
              <div className="px-6 py-5 border-b border-border/50 bg-secondary/50 flex items-center gap-2">
                <Cpu size={18} className="text-muted" />
                <h2 className="text-[15px] font-semibold text-primary">AI Models</h2>
              </div>
              <div className="p-6 space-y-6">

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-muted uppercase tracking-wider">Default Provider</label>
                    <div className="relative">
                      <select
                        value={selectedProvider}
                        onChange={(e) => setSelectedProvider(e.target.value)}
                        className="w-full text-sm px-4 py-2.5 rounded-xl bg-background border border-border text-primary focus:outline-none focus:ring-2 focus:ring-accent-blue/50 appearance-none cursor-pointer"
                      >
                        {providers.map((p) => (
                          <option key={p.provider} value={p.provider}>
                            {p.label} {!p.available && "(not configured)"}
                          </option>
                        ))}
                      </select>
                      <LayoutGrid size={14} className="absolute right-3 top-3 text-muted pointer-events-none" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-muted uppercase tracking-wider">Default Model</label>
                    <div className="relative">
                      <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                        className="w-full text-sm px-4 py-2.5 rounded-xl bg-background border border-border text-primary focus:outline-none focus:ring-2 focus:ring-accent-blue/50 appearance-none cursor-pointer"
                      >
                        {(currentProvider?.models || []).map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <LayoutGrid size={14} className="absolute right-3 top-3 text-muted pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-border/50">
                  <h3 className="text-sm font-medium text-primary mb-3">Provider Connections</h3>
                  <div className="space-y-2">
                    {providers.map((p) => (
                      <div
                        key={p.provider}
                        className="flex items-center justify-between p-3 rounded-xl border border-border bg-background"
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn("w-2 h-2 rounded-full", p.available ? "bg-green-500" : "bg-red-500")} />
                          <div>
                            <p className="text-sm font-medium text-primary leading-none mb-1">{p.label}</p>
                            <p className="text-[11px] text-muted">
                              {p.models.length} models available
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {p.available ? (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-green-500 bg-green-500/10 px-2 py-1 rounded">
                              <CheckCircle2 size={12} /> Connected
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-red-500 bg-red-500/10 px-2 py-1 rounded">
                              <XCircle size={12} /> Disconnected
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </section>

            {/* Appearance */}
            <section className="rounded-2xl border border-border bg-secondary overflow-hidden">
              <div className="px-6 py-5 border-b border-border/50 bg-secondary/50 flex items-center gap-2">
                <Monitor size={18} className="text-muted" />
                <h2 className="text-[15px] font-semibold text-primary">Appearance</h2>
              </div>
              <div className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-primary mb-1">Theme</h3>
                  <p className="text-xs text-muted">Toggle between light and dark modes.</p>
                </div>
                <button
                  onClick={toggleTheme}
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-border bg-background hover:bg-tertiary transition-colors text-primary shadow-sm"
                >
                  {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                </button>
              </div>
            </section>

            {/* Shortcuts */}
            <section className="rounded-2xl border border-border bg-secondary overflow-hidden">
              <div className="px-6 py-5 border-b border-border/50 bg-secondary/50 flex items-center gap-2">
                <Keyboard size={18} className="text-muted" />
                <h2 className="text-[15px] font-semibold text-primary">Keyboard Shortcuts</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-background">
                    <span className="text-xs font-medium text-muted">Send message</span>
                    <kbd className="px-2 py-1 rounded bg-secondary border border-border text-[10px] font-mono text-primary shadow-sm">Enter</kbd>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-background">
                    <span className="text-xs font-medium text-muted">New line</span>
                    <kbd className="px-2 py-1 rounded bg-secondary border border-border text-[10px] font-mono text-primary shadow-sm">Shift+Enter</kbd>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-background">
                    <span className="text-xs font-medium text-muted">Open search</span>
                    <kbd className="px-2 py-1 rounded bg-secondary border border-border text-[10px] font-mono text-primary shadow-sm">Cmd+K</kbd>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-background">
                    <span className="text-xs font-medium text-muted">New chat</span>
                    <kbd className="px-2 py-1 rounded bg-secondary border border-border text-[10px] font-mono text-primary shadow-sm">Cmd+Shift+O</kbd>
                  </div>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
