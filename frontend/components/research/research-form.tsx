"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";

interface Props {
  onSubmit: (question: string, provider: string, model: string, maxSources: number) => void;
  loading?: boolean;
}

const EXAMPLES = [
  "Compare vector databases for enterprise retrieval systems",
  "How should a startup choose between FastAPI, Django, and Flask?",
  "Analyze RAG system quality metrics for enterprise search",
  "Compare Groq and OpenAI for production app trade-offs",
];

export function ResearchForm({ onSubmit, loading }: Props) {
  const [question, setQuestion] = useState("");
  const [maxSources, setMaxSources] = useState(5);
  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const selectedModel = useAppStore((s) => s.selectedModel);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    onSubmit(question.trim(), selectedProvider, selectedModel, maxSources);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-semibold text-white mb-2">Research Inquiry</label>
        <div className="relative group">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={4}
            placeholder="Ask for comparisons, trade-offs, strategy guidance, or deep technical analysis…"
            className="w-full rounded-2xl border border-neutral-700 bg-neutral-900/80 px-5 py-4 text-[15px] leading-relaxed text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition-all placeholder:text-neutral-500 shadow-inner group-hover:border-neutral-600"
          />
          <div className="absolute right-4 bottom-4 text-xs font-medium text-neutral-500">
            {question.length} chars
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div>
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5 ml-1">Depth</label>
          <select
            value={maxSources}
            onChange={(e) => setMaxSources(Number(e.target.value))}
            className="text-sm px-3 py-2 rounded-xl bg-neutral-900 text-white border border-neutral-700 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors shadow-sm"
          >
            {[3, 5, 7, 10, 15].map((n) => (
              <option key={n} value={n}>{n} Sources</option>
            ))}
          </select>
        </div>
        <div className="flex-1" />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 disabled:opacity-40 disabled:hover:bg-white transition-all flex items-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:shadow-sm"
        >
          {loading ? (
            <span className="spinner !w-4 !h-4 !border-black/30 !border-t-black" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          )}
          {loading ? "Initializing..." : "Generate Report"}
        </button>
      </div>

      {/* Quick examples */}
      <div className="pt-2 border-t border-neutral-800">
        <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">Templates</label>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuestion(q)}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-neutral-800 bg-neutral-900/50 text-neutral-300 hover:bg-neutral-800 transition-all text-left max-w-full hover:border-neutral-700"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
