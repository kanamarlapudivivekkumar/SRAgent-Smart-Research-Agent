"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { fetchJobResult } from "@/lib/api";
import { ReportView } from "@/components/research/report-view";
import Link from "next/link";

export default function ResearchResultPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const [status, setStatus] = useState<string>("loading");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const poll = useCallback(async () => {
    try {
      const data = await fetchJobResult(jobId);
      setStatus(data.status);
      if (data.status === "completed" && data.result) {
        setResult(data.result);
      } else if (data.status === "failed") {
        setError(data.error || "Research job failed");
      }
      return data.status;
    } catch {
      setStatus("error");
      setError("Failed to load result");
      return "error";
    }
  }, [jobId]);

  useEffect(() => {
    let active = true;
    const check = async () => {
      const s = await poll();
      if (active && s === "running") {
        setTimeout(check, 2000);
      }
    };
    check();
    return () => { active = false; };
  }, [poll]);

  if (status === "loading" || status === "running") {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="spinner !w-8 !h-8" />
        <div className="text-center">
          <p className="text-sm font-medium">Research in progress…</p>
          <p className="text-xs text-gray-400 mt-1">
            Gathering sources, analyzing, and writing the report
          </p>
        </div>
        <div className="flex gap-2 mt-4">
          {["Planning", "Searching", "Analyzing", "Writing"].map((step, i) => (
            <span
              key={step}
              className="px-3 py-1 rounded-full text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 animate-pulse"
              style={{ animationDelay: `${i * 0.3}s` }}
            >
              {step}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (status === "failed" || status === "error") {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-red-500 text-sm">{error || "Something went wrong"}</p>
        <Link
          href="/research"
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          ← Back to Research
        </Link>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-8 md:px-8">
        <Link
          href="/research"
          className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-4 inline-block"
        >
          ← Back to Research
        </Link>
        {result && (
          <ReportView
            report={result.report || result}
            meta={result.meta}
          />
        )}
      </div>
    </div>
  );
}
