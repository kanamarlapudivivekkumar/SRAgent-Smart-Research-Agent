"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useCallback, useState, useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { fetchSessions, createSession, deleteSession } from "@/lib/api";
import { cn, relativeTime, truncate } from "@/lib/utils";
import { Plus, Home, Library, Settings, Search, MoreHorizontal, PanelLeftClose, PanelLeft, MessageSquare, Trash2, Edit2 } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

function groupSessionsByDate(sessions: any[]) {
  const groups: Record<string, any[]> = {
    "Today": [],
    "Yesterday": [],
    "Previous 7 Days": [],
    "Earlier": []
  };

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86400000;
  const weekAgo = today - 86400000 * 7;

  sessions.forEach((s) => {
    const d = new Date(s.updated_at || s.created_at).getTime();
    if (d >= today) groups["Today"].push(s);
    else if (d >= yesterday) groups["Yesterday"].push(s);
    else if (d >= weekAgo) groups["Previous 7 Days"].push(s);
    else groups["Earlier"].push(s);
  });

  return groups;
}

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const sessions = useAppStore((s) => s.sessions);
  const setSessions = useAppStore((s) => s.setSessions);
  const removeSession = useAppStore((s) => s.removeSession);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const [searchQuery, setSearchQuery] = useState("");

  const loadSessions = useCallback(async () => {
    try {
      const list = await fetchSessions();
      setSessions(list);
    } catch {
      // network error
    }
  }, [setSessions]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleNewChat = () => {
    router.push("/");
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      await deleteSession(id);
      removeSession(id);
      if (pathname === `/chat/${id}`) {
        router.push("/");
      }
    } catch {
    }
  };

  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    const lowerQ = searchQuery.toLowerCase();
    return sessions.filter(s => s.title.toLowerCase().includes(lowerQ));
  }, [sessions, searchQuery]);

  const grouped = useMemo(() => groupSessionsByDate(filteredSessions), [filteredSessions]);

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "flex flex-col h-full bg-sidebar border-r border-border shrink-0 transition-all duration-300 relative z-40 max-md:absolute max-md:inset-y-0 max-md:left-0",
          sidebarOpen ? "w-64 max-md:translate-x-0" : "w-0 max-md:-translate-x-full md:w-16",
          !sidebarOpen && "overflow-hidden"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 h-[52px]">
          {sidebarOpen && (
            <Link href="/" className="flex items-center gap-2 px-2 font-bold tracking-tight text-primary">
              <div className="w-6 h-6 rounded bg-primary text-secondary flex items-center justify-center text-xs">S</div>
              SRAgent
            </Link>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-muted hover:text-primary transition-colors mx-auto"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
          </button>
        </div>

        {/* New Chat Button */}
        <div className="px-3 pb-2 pt-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleNewChat}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl text-sm font-medium bg-neutral-900 text-white hover:bg-neutral-800 border border-neutral-800 transition-all shadow-sm w-full py-2",
                  !sidebarOpen && "px-0"
                )}
                aria-label="New thread"
              >
                <Plus size={16} />
                {sidebarOpen && "New Thread"}
              </button>
            </TooltipTrigger>
            {!sidebarOpen && <TooltipContent side="right">New Thread</TooltipContent>}
          </Tooltip>
        </div>

        {/* Navigation */}
        <nav className="px-3 py-2 space-y-1">
          <NavItem href="/" icon={<Home size={18} />} label="Home" active={pathname === "/"} collapsed={!sidebarOpen} />
          <NavItem href="/research" icon={<Library size={18} />} label="Library" active={pathname.startsWith("/research")} collapsed={!sidebarOpen} />
          <NavItem href="/settings" icon={<Settings size={18} />} label="Settings" active={pathname === "/settings"} collapsed={!sidebarOpen} />
        </nav>

        {/* Search */}
        {sidebarOpen && (
          <div className="px-4 py-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-2 text-muted" />
              <input
                type="search"
                placeholder="Search threads..."
                className="w-full bg-input border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-primary focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600 placeholder:text-muted"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Session list */}
        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-4 scrollbar-thin mt-2">
          {filteredSessions.length === 0 && sidebarOpen && (
            <p className="text-xs text-muted text-center py-4">No threads found</p>
          )}

          {Object.entries(grouped).map(([groupName, groupSessions]) => {
            if (groupSessions.length === 0) return null;
            return (
              <div key={groupName} className="space-y-1">
                {sidebarOpen && (
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-muted px-2 py-1 sticky top-0 bg-sidebar/95 backdrop-blur z-10">
                    {groupName}
                  </p>
                )}
                {groupSessions.map((s) => {
                  const active = pathname === `/chat/${s.id}`;
                  return (
                    <div key={s.id} className="relative group">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            href={`/chat/${s.id}`}
                            className={cn(
                              "flex items-center gap-2 rounded-lg text-sm transition-all",
                              sidebarOpen ? "px-3 py-2" : "justify-center p-2",
                              active
                                ? "bg-tertiary text-primary shadow-sm border border-border"
                                : "text-muted hover:bg-tertiary hover:text-primary border border-transparent"
                            )}
                          >
                            {!sidebarOpen && <MessageSquare size={16} />}
                            {sidebarOpen && (
                              <div className="min-w-0 pr-6 flex-1">
                                <p className="truncate font-medium">{s.title}</p>
                              </div>
                            )}
                          </Link>
                        </TooltipTrigger>
                        {(!sidebarOpen || s.title.length > 28) && (
                          <TooltipContent side="right">
                            {s.title}
                          </TooltipContent>
                        )}
                      </Tooltip>

                      {/* Context Menu Target Area */}
                      {sidebarOpen && (
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="p-1 rounded-md hover:bg-neutral-800 text-muted hover:text-primary">
                                <MoreHorizontal size={14} />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-32">
                              {/* <DropdownMenuItem><Edit2 size={14} className="mr-2" /> Rename</DropdownMenuItem> */}
                              <DropdownMenuItem
                                className="text-red-400 focus:text-red-300 focus:bg-red-950/30"
                                onSelect={() => handleDelete(s.id)}
                              >
                                <Trash2 size={14} className="mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </aside>
    </TooltipProvider>
  );
}

function NavItem({ href, icon, label, active, collapsed }: { href: string, icon: React.ReactNode, label: string, active: boolean, collapsed: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          className={cn(
            "flex items-center gap-3 rounded-xl transition-all relative overflow-hidden",
            collapsed ? "justify-center p-2" : "px-3 py-2",
            active
              ? "bg-tertiary text-primary font-medium"
              : "text-muted hover:bg-tertiary hover:text-primary"
          )}
        >
          {active && <div className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-accent-blue rounded-r-full" />}
          {icon}
          {!collapsed && <span className="text-sm">{label}</span>}
        </Link>
      </TooltipTrigger>
      {collapsed && <TooltipContent side="right">{label}</TooltipContent>}
    </Tooltip>
  );
}
