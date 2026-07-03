"use client";

import { useRouter } from "next/navigation";
import { createSession } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { Composer } from "@/components/chat/composer";
import { motion } from "motion/react";
import { Search, Brain, Code, Terminal, Network, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  { text: "Compare Vector databases for enterprise", icon: Network },
  { text: "Explain RAG architecture patterns", icon: Brain },
  { text: "FastAPI vs Django for ML APIs", icon: Code },
  { text: "How does Perplexity search work?", icon: Search },
  { text: "Write a FastAPI middleware for rate limiting", icon: Terminal },
  { text: "Best security practices for LLM integrations", icon: Shield },
];

export default function ChatHomePage() {
  const router = useRouter();
  const addSession = useAppStore((s) => s.addSession);

  const handleSend = async (message: string) => {
    try {
      const session = await createSession(message.slice(0, 80));
      addSession(session);
      router.push(`/chat/${session.id}?firstMessage=${encodeURIComponent(message)}`);
    } catch (err) {
      console.error("Failed to create session:", err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="max-w-3xl w-full flex flex-col items-center space-y-10 mt-[-5dvh]"
        >
          <div className="text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-primary">
              What do you want to know?
            </h2>
          </div>

          <div className="w-full">
            <Composer onSend={handleSend} placeholder="Ask anything..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full px-4">
            {SUGGESTIONS.map((item, i) => (
              <button
                key={i}
                onClick={() => handleSend(item.text)}
                className="flex items-center gap-3 p-3 rounded-xl bg-secondary border border-border hover:bg-tertiary transition-colors group text-left shadow-sm hover:shadow active:scale-[0.98]"
              >
                <div className="shrink-0 p-2 rounded-lg bg-background border border-border text-muted group-hover:text-accent-blue transition-colors">
                  <item.icon size={16} />
                </div>
                <span className="text-xs font-medium text-primary leading-snug">
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
