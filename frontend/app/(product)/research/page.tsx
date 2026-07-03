"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ResearchForm } from "@/components/research/research-form";
import { createResearchJob, fetchJobs } from "@/lib/api";
import { relativeTime } from "@/lib/utils";
import type { ResearchJob } from "@/lib/types";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Search, Database, FileText, CheckCircle2, ChevronRight } from "lucide-react";

const STEPS = [
  "Formulating research queries...",
  "Gathering sources from the web...",
  "Reading and processing documents...",
  "Synthesizing findings into report...",
  "Finalizing formatting..."
];

export default function ResearchPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<ResearchJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const loadJobs = useCallback(async () => {
    try {
      const list = await fetchJobs();
      setJobs(list);
    } catch {
      // offline
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingStep(s => Math.min(s + 1, STEPS.length - 1));
    }, 4500); // 4.5 seconds per fake step
    return () => clearInterval(interval);
  }, [loading]);

  const handleSubmit = async (
    question: string,
    provider: string,
    model: string,
    maxSources: number,
  ) => {
    setLoading(true);
    setLoadingStep(0);
    try {
      const job = await createResearchJob(question, provider, model, maxSources);
      router.push(`/research/${job.id}`);
    } catch (err) {
      console.error("Research failed:", err);
      setLoading(false);
    }
  };

  const statusColor: Record<string, string> = {
    running: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    completed: "bg-green-500/10 text-green-500 border-green-500/20",
    failed: "bg-red-500/10 text-red-500 border-red-500/20",
    pending: "bg-neutral-800 text-neutral-400 border-neutral-700",
  };

  return (
    <div className="h-full overflow-y-auto bg-background scrollbar-thin">
      <div className="max-w-4xl mx-auto px-4 py-8 md:px-8 space-y-8">

        {/* Header */}
        <div className="text-center pt-8 pb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-secondary border border-border shadow-xl mb-6">
            <Database size={28} className="text-accent-blue" />
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold mb-3 text-primary tracking-tight">Deep Research</h1>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Generate highly structured research reports with in-depth analysis, multiple source validations, and inline citations.
          </p>
        </div>

        {/* Loading Overlay or Form */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-3xl border border-border p-8 md:p-12 bg-secondary/50 backdrop-blur-md shadow-2xl flex flex-col items-center justify-center min-h-[400px]"
            >
              <div className="w-16 h-16 relative mb-8">
                <div className="absolute inset-0 border-4 border-transparent border-t-accent-blue border-r-accent-blue rounded-full animate-spin" />
                <div className="absolute inset-2 border-4 border-transparent border-b-accent-blue border-l-accent-blue rounded-full animate-spin direction-reverse" />
                <Search className="absolute inset-0 m-auto text-accent-blue animate-pulse" size={24} />
              </div>
              <h3 className="text-xl font-medium text-primary mb-2">Researching...</h3>
              <p className="text-muted text-sm text-center max-w-sm mb-8 h-6 overflow-hidden">
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={loadingStep}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="block"
                  >
                    {STEPS[loadingStep]}
                  </motion.span>
                </AnimatePresence>
              </p>

              <div className="w-full max-w-md bg-background rounded-full h-1.5 overflow-hidden">
                <motion.div
                  className="h-full bg-accent-blue"
                  initial={{ width: "0%" }}
                  animate={{ width: `${((loadingStep + 1) / STEPS.length) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-3xl border border-border p-6 md:p-8 bg-secondary shadow-lg relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-accent-blue/10 transition-colors pointer-events-none" />
              <ResearchForm onSubmit={handleSubmit} loading={loading} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Job History */}
        {!loading && jobs.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="pt-8"
          >
            <div className="flex items-center gap-2 mb-6 text-sm font-semibold text-muted uppercase tracking-widest">
              <FileText size={16} />
              <span>Recent Reports</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/research/${job.id}`}
                  className="block rounded-2xl border border-border bg-secondary p-5 hover:bg-tertiary transition-all hover:shadow-lg group active:scale-[0.98]"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <span className={`shrink-0 px-2.5 py-1 rounded-md text-[10px] uppercase tracking-wider font-bold border ${statusColor[job.status] || statusColor.pending}`}>
                      {job.status}
                    </span>
                    <ChevronRight size={16} className="text-muted group-hover:text-primary transition-colors group-hover:translate-x-1" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-medium text-primary mb-3 leading-snug line-clamp-2">{job.question}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted font-medium">
                      <span>{relativeTime(job.created_at)}</span>
                      <span className="w-1 h-1 rounded-full bg-border" />
                      <span>{job.max_sources} sources</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
