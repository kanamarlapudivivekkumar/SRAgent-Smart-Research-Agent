"use client";

import ReactMarkdown from "react-markdown";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Copy, Download, Share, CheckCircle2 } from "lucide-react";

interface ReportData {
  title?: string;
  abstract?: string;
  introduction?: string;
  methodology?: string;
  comparative_analysis?: string;
  conclusion?: string;
  key_findings?: string[];
  references?: string[];
}

interface Meta {
  provider?: string;
  model?: string;
  source_count?: number;
  fallback_used?: boolean;
  topics?: string[];
}

interface Props {
  report: ReportData;
  meta?: Meta;
}

export function ReportView({ report, meta }: Props) {
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState("abstract");

  const sections = [
    { id: "abstract", label: "Abstract", content: report.abstract },
    { id: "introduction", label: "Introduction", content: report.introduction },
    { id: "methodology", label: "Methodology", content: report.methodology },
    { id: "comparative", label: "Comparative Analysis", content: report.comparative_analysis },
    { id: "conclusion", label: "Conclusion", content: report.conclusion },
  ].filter((s) => s.content);

  const exportMarkdown = () => {
    const lines = [`# ${report.title || "Research Report"}\n`];
    sections.forEach((s) => lines.push(`## ${s.label}\n\n${s.content}\n`));
    if (report.key_findings?.length) {
      lines.push("## Key Findings\n");
      report.key_findings.forEach((f) => lines.push(`- ${f}`));
      lines.push("");
    }
    if (report.references?.length) {
      lines.push("## References\n");
      report.references.forEach((r) => lines.push(`- ${r}`));
      lines.push("");
    }
    const text = lines.join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 relative">

      {/* Left Sidebar: Sticky TOC */}
      <div className="hidden md:block w-56 shrink-0 relative">
        <div className="sticky top-24 space-y-6">
          <nav className="space-y-1 border-l-2 border-border pl-4">
            {sections.map(s => (
              <button
                key={s.id}
                onClick={() => scrollToSection(s.id)}
                className={cn(
                  "block w-full text-left px-2 py-1.5 text-sm font-medium transition-colors rounded-sm",
                  activeSection === s.id ? "text-primary -ml-[18px] pl-[18px] border-l-2 border-accent-blue bg-accent-blue/5" : "text-muted hover:text-primary hover:bg-secondary"
                )}
              >
                {s.label}
              </button>
            ))}
            {report.key_findings && report.key_findings.length > 0 && (
              <button
                onClick={() => scrollToSection('key_findings')}
                className={cn(
                  "block w-full text-left px-2 py-1.5 text-sm font-medium transition-colors rounded-sm",
                  activeSection === 'key_findings' ? "text-primary -ml-[18px] pl-[18px] border-l-2 border-accent-blue bg-accent-blue/5" : "text-muted hover:text-primary hover:bg-secondary"
                )}
              >
                Key Findings
              </button>
            )}
            {report.references && report.references.length > 0 && (
              <button
                onClick={() => scrollToSection('references')}
                className={cn(
                  "block w-full text-left px-2 py-1.5 text-sm font-medium transition-colors rounded-sm",
                  activeSection === 'references' ? "text-primary -ml-[18px] pl-[18px] border-l-2 border-accent-blue bg-accent-blue/5" : "text-muted hover:text-primary hover:bg-secondary"
                )}
              >
                References
              </button>
            )}
          </nav>

          <div className="pt-8 border-t border-border/50">
            <h4 className="text-[10px] uppercase font-bold text-muted tracking-wider mb-3">Export</h4>
            <div className="space-y-2">
              <button
                onClick={exportMarkdown}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg bg-secondary hover:bg-tertiary transition-colors text-xs font-medium text-primary border border-border/50"
              >
                {copied ? <CheckCircle2 size={14} className="text-green-500" /> : <Copy size={14} />}
                {copied ? "Copied Markdown" : "Copy Markdown"}
              </button>
              <button className="flex items-center gap-2 w-full px-3 py-2 rounded-lg bg-secondary hover:bg-tertiary transition-colors text-xs font-medium text-primary border border-border/50">
                <Download size={14} /> Download PDF
              </button>
              <button className="flex items-center gap-2 w-full px-3 py-2 rounded-lg bg-secondary hover:bg-tertiary transition-colors text-xs font-medium text-primary border border-border/50">
                <Share size={14} /> Share Report
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 space-y-12 pb-24">
        {/* Meta Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary mb-6">{report.title || "Research Report"}</h1>
          {meta && (
            <div className="flex flex-wrap items-center gap-3 text-xs mb-8">
              <span className="px-2.5 py-1 rounded-md bg-accent-blue/10 text-accent-blue border border-accent-blue/20 font-medium">
                {meta.provider || "local"} / {meta.model || "fallback"}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-secondary border border-border text-muted">
                {meta.source_count || 0} Sources
              </span>
              {meta.topics && meta.topics.length > 0 && (
                <div className="flex items-center gap-1.5 ml-2 border-l border-border pl-4">
                  {meta.topics.map((t, i) => (
                    <span key={i} className="text-muted font-medium hover:text-primary cursor-pointer transition-colors">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sections */}
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-24">
            <h3 className="text-xl font-semibold text-primary mb-4 pb-2 border-b border-border/50">
              {s.label}
            </h3>
            <div className="prose-chat text-[15px] leading-[1.75] text-primary">
              <ReactMarkdown
                components={{
                  a: ({ node, ...props }) => {
                    const isCitation = /^\[\d+\]$/.test(props.children?.toString() || "");
                    if (isCitation) {
                      return (
                        <a
                          {...props}
                          className="bg-secondary text-accent-blue px-1.5 py-0.5 rounded-sm text-xs font-mono cursor-pointer hover:bg-tertiary transition-colors no-underline ml-1"
                        />
                      );
                    }
                    return <a {...props} />;
                  }
                }}
              >
                {s.content!}
              </ReactMarkdown>
            </div>
          </section>
        ))}

        {/* Key Findings */}
        {report.key_findings && report.key_findings.length > 0 && (
          <section id="key_findings" className="scroll-mt-24">
            <h3 className="text-xl font-semibold text-primary mb-4 pb-2 border-b border-border/50">
              Key Findings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {report.key_findings.map((f, i) => (
                <div key={i} className="flex gap-3 text-sm p-4 rounded-xl border border-border bg-secondary">
                  <div className="shrink-0 w-6 h-6 rounded-full bg-accent-blue/10 flex items-center justify-center text-accent-blue font-bold text-xs mt-0.5">
                    {i + 1}
                  </div>
                  <span className="leading-relaxed text-primary">{f}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* References */}
        {report.references && report.references.length > 0 && (
          <section id="references" className="scroll-mt-24">
            <h3 className="text-xl font-semibold text-primary mb-4 pb-2 border-b border-border/50">
              References
            </h3>
            <ul className="space-y-3">
              {report.references.map((r, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="text-muted font-mono bg-secondary px-2 py-0.5 rounded text-xs shrink-0 self-start mt-0.5">
                    [{i + 1}]
                  </span>
                  <a
                    href={r}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-blue hover:underline break-all leading-relaxed"
                  >
                    {r}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

