"use client";

import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface Props {
  role: "user" | "assistant" | "system";
  content: string;
  streaming?: boolean;
  provider?: string | null;
  model?: string | null;
}

export function MessageBubble({ role, content, streaming, provider, model }: Props) {
  const [copied, setCopied] = useState(false);

  const isUser = role === "user";

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className={cn(
        "group flex gap-4 px-4 py-5 md:px-8 hover:bg-neutral-900/50 transition-colors",
        isUser ? "justify-end" : ""
      )}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5 border border-white/10 shadow-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 10h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10z" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      )}

      <div className={cn("max-w-[85%] md:max-w-[70%] min-w-0", isUser && "order-first")}>
        {/* Message content */}
        <div
          className={cn(
            "rounded-2xl px-5 py-3.5 text-[15px] leading-[1.6]",
            isUser
              ? "bg-white text-black rounded-tr-sm"
              : "bg-transparent text-neutral-200",
            streaming && "streaming-cursor"
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="prose-chat">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Actions */}
        {!isUser && !streaming && content && (
          <div className="flex items-center gap-3 mt-2 pl-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className="text-[11px] font-medium text-neutral-500 hover:text-neutral-300 transition-colors flex items-center gap-1"
            >
              {copied ? (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Copied
                </>
              ) : (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Copy
                </>
              )}
            </button>
            {provider && (
              <span className="text-[11px] font-medium text-neutral-600 bg-neutral-900/50 px-2 py-0.5 rounded border border-neutral-800">
                {provider} / {model}
              </span>
            )}
          </div>
        )}
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-neutral-400 text-xs font-bold shrink-0 mt-0.5 shadow-sm">
          U
        </div>
      )}
    </div>
  );
}
