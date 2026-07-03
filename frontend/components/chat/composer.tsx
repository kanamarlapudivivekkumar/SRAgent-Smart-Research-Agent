"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Square, Zap, Microscope } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onSend: (message: string) => void;
  onStop?: () => void;
  disabled?: boolean;
  streaming?: boolean;
  placeholder?: string;
}

export function Composer({
  onSend,
  onStop,
  disabled = false,
  streaming = false,
  placeholder = "Ask anything...",
}: Props) {
  const [value, setValue] = useState("");
  const [isPro, setIsPro] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const pathname = usePathname();

  // Auto-focus logic
  useEffect(() => {
    // Only focus if not on mobile (small screen might pop keyboard annoyingly)
    if (window.innerWidth > 768) {
      ref.current?.focus();
    }
  }, [pathname]);

  // Auto-resize
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    // We could pass mode depending on isPro, but for now just send string
    // backend handles mode if sent as a param, or logic in standard chat page.
    onSend(trimmed);
    setValue("");
    if (ref.current) ref.current.style.height = "auto";
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="bg-gradient-to-t from-background via-background to-transparent px-3 md:px-4 pb-6 pt-4 w-full">
      <div className="relative flex flex-col max-w-3xl mx-auto bg-input border border-border rounded-2xl shadow-xl overflow-hidden focus-within:ring-2 focus-within:ring-accent-blue/30 transition-shadow">
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={placeholder}
          disabled={disabled}
          aria-label="Message input"
          className="w-full resize-none bg-transparent px-4 py-4 text-[15px] focus:outline-none disabled:opacity-50 placeholder:text-muted max-h-[200px] min-h-[56px] text-primary"
        />

        {/* Bottom Bar within composer */}
        <div className="flex items-center justify-between px-3 pb-3 pt-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPro(false)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors",
                !isPro ? "bg-secondary text-primary border-border border" : "text-muted hover:bg-secondary hover:text-primary"
              )}
            >
              <Zap size={14} className={!isPro ? "text-accent-blue" : ""} /> Quick
            </button>
            <button
              onClick={() => setIsPro(true)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors",
                isPro ? "bg-secondary text-primary border-border border" : "text-muted hover:bg-secondary hover:text-primary"
              )}
            >
              <Microscope size={14} className={isPro ? "text-accent-blue" : ""} /> Deep Research
            </button>
          </div>

          <div className="flex items-center gap-2">
            {streaming ? (
              <button
                onClick={onStop}
                aria-label="Stop generating"
                className="shrink-0 p-2 rounded-full bg-secondary text-primary hover:bg-tertiary border border-border transition-colors animate-in fade-in"
              >
                <Square size={16} fill="currentColor" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={disabled || !value.trim()}
                aria-label="Send message"
                className="shrink-0 p-2 rounded-full bg-primary text-secondary hover:opacity-90 disabled:opacity-30 disabled:hover:opacity-30 transition-colors animate-in fade-in"
              >
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
