"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { fetchMessages } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { useChatStream } from "@/hooks/use-chat-stream";
import { MessageList } from "@/components/chat/message-list";
import { Composer } from "@/components/chat/composer";
import type { ChatMessage } from "@/lib/types";

export default function ChatSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const selectedModel = useAppStore((s) => s.selectedModel);
  const updateSessionInList = useAppStore((s) => s.updateSessionInList);
  const firstMessageSent = useRef(false);

  const {
    isStreaming,
    streamingContent,
    sendStreaming,
    stopStreaming,
  } = useChatStream(sessionId);

  const loadMessages = useCallback(async () => {
    try {
      const msgs = await fetchMessages(sessionId);
      setMessages(msgs);
    } catch {
      // session may not exist yet
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleSend = useCallback(async (message: string) => {
    // Optimistically add user message
    const tempUserMsg: ChatMessage = {
      id: Date.now(),
      session_id: sessionId,
      role: "user",
      content: message,
      provider: null,
      model: null,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    await sendStreaming(
      message,
      selectedProvider,
      selectedModel,
      (content, session) => {
        // Add the assistant message once stream completes
        const assistantMsg: ChatMessage = {
          id: Date.now() + 1,
          session_id: sessionId,
          role: "assistant",
          content,
          provider: selectedProvider,
          model: selectedModel,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);

        // Update session title in sidebar
        if (session) {
          updateSessionInList(session);
        }
      },
    );
  }, [sessionId, selectedProvider, selectedModel, sendStreaming, updateSessionInList]);

  // Keep a ref to the latest handleSend so useEffect always sees the current version
  const handleSendRef = useRef(handleSend);
  handleSendRef.current = handleSend;

  // Handle first message from new chat redirect
  useEffect(() => {
    if (firstMessageSent.current) return;
    const firstMessage = searchParams.get("firstMessage");
    if (firstMessage && !loading) {
      firstMessageSent.current = true;
      // Use the ref so we always call the latest version
      handleSendRef.current(firstMessage);
    }
  }, [loading, searchParams]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <MessageList
        messages={messages}
        streamingContent={streamingContent}
        isStreaming={isStreaming}
      />
      <Composer
        onSend={handleSend}
        onStop={stopStreaming}
        disabled={isStreaming}
        streaming={isStreaming}
      />
    </div>
  );
}

