"use client";

import { useRef, useEffect, useMemo, useState } from "react";
import { AnswerBlock } from "./answer-block";
import type { ChatMessage } from "@/lib/types";
import { ArrowDown } from "lucide-react";

interface Props {
  messages: ChatMessage[];
  streamingContent?: string;
  isStreaming?: boolean;
}

export function MessageList({ messages, streamingContent, isStreaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const prevMessagesLength = useRef(messages.length);

  useEffect(() => {
    const container = containerRef.current;
    const isNewMessage = messages.length > prevMessagesLength.current;
    prevMessagesLength.current = messages.length;

    if (container) {
      // Very generous scroll threshold to account for textareas shrinking/growing
      const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 350;

      // Always scroll to bottom on new message, otherwise respect user scroll position
      if (isNewMessage || isNearBottom) {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, streamingContent]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    if (scrollHeight - scrollTop - clientHeight > 150) {
      setShowScrollButton(true);
    } else {
      setShowScrollButton(false);
    }
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Group messages into thread blocks.
  const turns = useMemo(() => {
    const list: { query?: string; content: string; id: number }[] = [];
    let currentQuery: string | undefined = undefined;

    for (const m of messages) {
      if (m.role === "user") {
        currentQuery = m.content;
      } else if (m.role === "assistant") {
        list.push({ query: currentQuery, content: m.content, id: m.id });
        currentQuery = undefined;
      }
    }

    if (currentQuery && !isStreaming) {
      list.push({ query: currentQuery, content: "", id: Date.now() });
      currentQuery = undefined;
    }
    return { list, lastQuery: currentQuery };
  }, [messages, isStreaming]);

  if (messages.length === 0 && !isStreaming) {
    return null;
  }

  return (
    <div
      className="flex-1 overflow-y-auto relative scrollbar-thin scroll-smooth"
      ref={containerRef}
      onScroll={handleScroll}
    >
      <div className="max-w-3xl mx-auto py-8 px-4 sm:px-8">
        {turns.list.map((turn) => (
          <AnswerBlock
            key={turn.id}
            query={turn.query}
            content={turn.content}
          />
        ))}

        {/* Streaming message */}
        {isStreaming && (
          <AnswerBlock
            query={turns.lastQuery}
            content={streamingContent || ""}
            streaming
          />
        )}

        <div ref={bottomRef} className="h-10" />
      </div>

      {showScrollButton && (
        <button
          onClick={scrollToBottom}
          className="fixed bottom-24 right-8 lg:right-[calc(50%-24rem+2rem)] w-10 h-10 rounded-full bg-secondary border border-border flex items-center justify-center text-primary shadow-xl hover:bg-tertiary transition-transform opacity-90 hover:opacity-100 z-50 animate-in zoom-in"
          aria-label="Scroll to bottom"
        >
          <ArrowDown size={18} />
        </button>
      )}
    </div>
  );
}
