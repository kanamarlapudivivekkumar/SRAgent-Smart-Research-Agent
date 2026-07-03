import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "success" | "warning" | "error" | "neutral"
}

function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
    return (
        <div
            className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-accent-blue focus:ring-offset-2",
                {
                    "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100":
                        variant === "neutral",
                    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400":
                        variant === "success",
                    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400":
                        variant === "warning",
                    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400":
                        variant === "error",
                },
                className
            )}
            {...props}
        />
    )
}

export { Badge }
