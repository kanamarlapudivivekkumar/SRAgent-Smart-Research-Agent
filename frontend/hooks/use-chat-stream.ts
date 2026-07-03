"use client";

import { useRef, useState, useCallback } from "react";
import { readStream } from "@/lib/stream";
import { streamUrl } from "@/lib/api";
import type { ChatMessage, ChatSession, StreamEvent } from "@/lib/types";

export function useChatStream(sessionId: string) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [lastAssistantMessage, setLastAssistantMessage] = useState<ChatMessage | null>(null);
  const [lastSession, setLastSession] = useState<ChatSession | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const sendStreaming = useCallback(
    async (
      message: string,
      provider?: string,
      model?: string,
      onComplete?: (content: string, session: ChatSession | null) => void,
    ) => {
      setIsStreaming(true);
      setStreamingContent("");
      setLastAssistantMessage(null);

      const controller = new AbortController();
      abortRef.current = controller;

      let accumulated = "";
      let sessionInfo: ChatSession | null = null;

      try {
        await readStream(
          streamUrl(sessionId),
          { message, provider, model },
          (event: StreamEvent) => {
            switch (event.type) {
              case "message_start":
                if (event.session) {
                  sessionInfo = event.session;
                  setLastSession(event.session);
                }
                break;
              case "token":
                accumulated += event.content || "";
                setStreamingContent(accumulated);
                break;
              case "message_end":
                // Stream complete
                break;
              case "error":
                // Show the error message as the response content
                accumulated = event.error || "An unknown error occurred.";
                setStreamingContent(accumulated);
                break;
            }
          },
          controller.signal,
        );
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Stream error:", err);
        }
      }

      setIsStreaming(false);
      setStreamingContent("");

      if (accumulated) {
        const msg: ChatMessage = {
          id: Date.now(), // temp id
          session_id: sessionId,
          role: "assistant",
          content: accumulated,
          provider: null,
          model: null,
          created_at: new Date().toISOString(),
        };
        setLastAssistantMessage(msg);
        onComplete?.(accumulated, sessionInfo);
      }
    },
    [sessionId],
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return {
    isStreaming,
    streamingContent,
    lastAssistantMessage,
    lastSession,
    sendStreaming,
    stopStreaming,
  };
}
