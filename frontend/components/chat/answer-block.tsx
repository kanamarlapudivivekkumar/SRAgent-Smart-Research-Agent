"use client";

import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { SourceCards } from "./source-cards";
import { Copy, RefreshCw, Share, ThumbsUp, ThumbsDown } from "lucide-react";
import React from "react";

interface Props {
    query?: string;
    content: string;
    sources?: { url: string; title: string; domain?: string }[];
    related?: string[];
    streaming?: boolean;
}

export function AnswerBlock({ query, content, sources, related, streaming }: Props) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="border-b border-border/50 py-8">
            {/* Query */}
            {query && (
                <h2 className="text-xl font-semibold text-primary mb-6">{query}</h2>
            )}

            {/* Sources Ribbon */}
            {sources && sources.length > 0 && (
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3 text-sm font-medium text-muted">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                        </svg>
                        Sources
                    </div>
                    <SourceCards sources={sources} />
                </div>
            )}

            {/* Answer Body */}
            <div className="mb-6">
                <div className={cn("prose-chat text-[15px] leading-[1.75] text-primary", streaming && "streaming-cursor")}>
                    <ReactMarkdown
                        components={{
                            pre: ({ children, ...props }) => {
                                const childArray = React.Children.toArray(children);
                                let textContent = "";
                                if (childArray.length > 0) {
                                    const firstChild = childArray[0];
                                    if (React.isValidElement(firstChild) && firstChild.props.children) {
                                        textContent = String(firstChild.props.children);
                                    }
                                }

                                return (
                                    <div className="relative group my-4">
                                        <button
                                            onClick={() => {
                                                if (typeof textContent === 'string') navigator.clipboard.writeText(textContent);
                                            }}
                                            className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 px-2 py-1 rounded bg-neutral-700 text-xs text-neutral-300 hover:bg-neutral-600 transition-opacity"
                                        >
                                            Copy
                                        </button>
                                        <pre {...props}>{children}</pre>
                                    </div>
                                );
                            },
                            a: ({ node, ...props }) => {
                                // Inline citation styling if it's a number like [1]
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
                        {content || " "}
                    </ReactMarkdown>
                </div>
            </div>

            {/* Actions */}
            {!streaming && content && (
                <div className="flex items-center gap-2 mt-4 text-muted">
                    <button onClick={handleCopy} className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-secondary hover:text-primary transition-colors text-xs font-medium">
                        <Copy size={14} /> {copied ? "Copied!" : "Copy"}
                    </button>
                    <button className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-secondary hover:text-primary transition-colors text-xs font-medium">
                        <RefreshCw size={14} /> Rewrite
                    </button>
                    <button className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-secondary hover:text-primary transition-colors text-xs font-medium">
                        <Share size={14} /> Share
                    </button>
                    <div className="h-4 w-px bg-border mx-1" />
                    <button className="p-1.5 rounded-md hover:bg-secondary hover:text-primary transition-colors">
                        <ThumbsUp size={14} />
                    </button>
                    <button className="p-1.5 rounded-md hover:bg-secondary hover:text-primary transition-colors">
                        <ThumbsDown size={14} />
                    </button>
                </div>
            )}

            {/* Related Questions */}
            {!streaming && related && related.length > 0 && (
                <div className="mt-8">
                    <div className="flex items-center gap-2 mb-3 text-sm font-medium text-muted">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
                        </svg>
                        Related
                    </div>
                    <div className="flex flex-col gap-2 items-start">
                        {related.map((q, i) => (
                            <button
                                key={i}
                                className="text-left bg-secondary border border-border rounded-lg px-4 py-2 text-sm text-primary hover:bg-tertiary transition-colors"
                            >
                                + {q}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
