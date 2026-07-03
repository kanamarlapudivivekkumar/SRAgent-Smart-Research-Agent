"use client";

import { useEffect, useCallback, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { fetchProviders } from "@/lib/api";
import { Sun, Moon, User, ChevronDown, PanelLeft, Settings } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const providers = useAppStore((s) => s.providers);
  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const selectedModel = useAppStore((s) => s.selectedModel);
  const setProviders = useAppStore((s) => s.setProviders);
  const setSelectedProvider = useAppStore((s) => s.setSelectedProvider);
  const setSelectedModel = useAppStore((s) => s.setSelectedModel);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const sessions = useAppStore((s) => s.sessions);

  const [mounted, setMounted] = useState(false);

  const loadProviders = useCallback(async () => {
    try {
      const data = await fetchProviders();
      setProviders(data.providers, data.default_provider);
    } catch {
      // offline
    }
  }, [setProviders]);

  useEffect(() => {
    setMounted(true);
    loadProviders();
  }, [loadProviders]);

  const currentProvider = providers.find((p) => p.provider === selectedProvider);

  // Breadcrumb logic
  let breadcrumb = "Home";
  if (pathname.startsWith("/chat/")) {
    const id = pathname.split("/").pop();
    const session = mounted ? sessions.find((s) => s.id === id) : null;
    breadcrumb = session ? `Thread: ${session.title}` : "Thread";
  } else if (pathname.startsWith("/research/")) {
    breadcrumb = "Research";
  } else if (pathname.startsWith("/settings")) {
    breadcrumb = "Settings";
  } else if (pathname === "/library") {
    breadcrumb = "Library";
  }

  if (!mounted) {
    return (
      <header className="flex items-center justify-between gap-4 px-4 h-[52px] border-b border-border bg-black/50 backdrop-blur-md shrink-0 sticky top-0 z-20">
        <div className="flex items-center gap-3 overflow-hidden">
          <button className="p-1.5 rounded-lg text-muted transition-colors opacity-0 pointer-events-none">
            <PanelLeft size={18} />
          </button>
          <span className="text-[13px] font-medium tracking-wide text-primary truncate max-w-[200px] sm:max-w-sm">
            {breadcrumb}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-24 h-8 bg-tertiary rounded-full animate-pulse" />
          <div className="w-8 h-8 rounded-full bg-tertiary animate-pulse" />
          <div className="w-8 h-8 rounded-full bg-neutral-800 ml-1 animate-pulse" />
        </div>
      </header>
    );
  }

  return (
    <TooltipProvider>
      <header className="flex items-center justify-between gap-4 px-4 h-[52px] border-b border-border bg-black/50 backdrop-blur-md shrink-0 sticky top-0 z-20">
        {/* Left */}
        <div className="flex items-center gap-3 overflow-hidden">
          {!sidebarOpen && (
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg hover:bg-tertiary text-muted hover:text-primary transition-colors"
              aria-label="Expand sidebar"
            >
              <PanelLeft size={18} />
            </button>
          )}
          <span className="text-[13px] font-medium tracking-wide text-primary truncate max-w-[200px] sm:max-w-sm">
            {breadcrumb}
          </span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Model pill replacing the giant selects */}
          {pathname !== "/settings" && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full bg-tertiary text-primary hover:bg-neutral-800 border border-border transition-colors">
                  <span className="hidden sm:inline-block max-w-[120px] truncate">
                    {currentProvider?.label || "AI"} &middot; {selectedModel || "Model"}
                  </span>
                  <span className="sm:hidden">AI</span>
                  <ChevronDown size={14} className="text-muted" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Select Model</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {providers.map(p => (
                  <div key={p.provider} className="mb-2">
                    <div className="px-2 py-1 text-[10px] font-bold text-muted uppercase tracking-wider">{p.label}</div>
                    {p.models.map(m => (
                      <DropdownMenuItem
                        key={m}
                        className={selectedModel === m && selectedProvider === p.provider ? "bg-accent-blue/10 text-accent-blue font-medium" : ""}
                        onSelect={() => {
                          setSelectedProvider(p.provider);
                          setSelectedModel(m);
                        }}
                      >
                        {m}
                      </DropdownMenuItem>
                    ))}
                  </div>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={toggleTheme}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-tertiary text-muted hover:text-primary transition-colors"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Toggle theme</TooltipContent>
          </Tooltip>

          {/* User profile placeholder */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-8 h-8 ml-1 rounded-full bg-neutral-800 flex items-center justify-center text-primary hover:ring-2 ring-accent-blue ring-offset-2 ring-offset-background transition-all">
                <User size={14} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-2.5 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center">
                  <User size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">User</span>
                  <span className="text-[10px] text-muted uppercase">Workspace Plan</span>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => router.push("/settings")}>
                <Settings size={14} className="mr-2" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5 text-[10px] text-muted font-medium">SRAgent v2.0</div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </TooltipProvider>
  );
}
