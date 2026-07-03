"use client";

interface Source {
    url: string;
    title: string;
    domain?: string;
}

interface Props {
    sources: Source[];
}

export function SourceCards({ sources }: Props) {
    if (!sources || sources.length === 0) return null;

    return (
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-thin pb-2 mb-4">
            {sources.slice(0, 5).map((s, i) => {
                const domain = s.domain || new URL(s.url).hostname;
                return (
                    <a
                        key={i}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-40 h-24 shrink-0 rounded-xl border border-border bg-secondary p-3 flex flex-col gap-2 hover:bg-tertiary transition-colors snap-start group"
                    >
                        <div className="flex items-center gap-2">
                            <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`} alt="" className="w-4 h-4 rounded-sm" />
                            <span className="text-[10px] text-muted font-medium truncate">{domain}</span>
                        </div>
                        <p className="text-xs text-primary font-medium line-clamp-2 leading-snug group-hover:text-accent-blue transition-colors">
                            {s.title}
                        </p>
                    </a>
                );
            })}
            {sources.length > 5 && (
                <div className="w-40 h-24 shrink-0 rounded-xl border border-border bg-secondary p-3 flex flex-col items-center justify-center text-muted snap-start">
                    <span className="text-sm font-medium">+{sources.length - 5}</span>
                    <span className="text-xs">More</span>
                </div>
            )}
        </div>
    );
}
