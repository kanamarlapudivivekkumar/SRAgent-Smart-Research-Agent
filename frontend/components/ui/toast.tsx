"use client"

import * as React from "react"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

export function Toaster() {
    const { toasts, removeToast } = useToast()

    return (
        <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none sm:bottom-8 sm:right-8">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={cn(
                        "pointer-events-auto flex w-full max-w-sm flex-col gap-1 rounded-xl border p-4 px-6 shadow-2xl transition-all animate-in fade-in slide-in-from-bottom-5",
                        {
                            "bg-secondary border-border text-primary": (!toast.type || toast.type === "default"),
                            "bg-green-950/90 border-green-900 text-green-100": toast.type === "success",
                            "bg-red-950/90 border-red-900 text-red-100": toast.type === "error",
                        }
                    )}
                >
                    <div className="flex justify-between items-start">
                        <div className="flex flex-col gap-1">
                            {toast.title && <div className="text-sm font-semibold">{toast.title}</div>}
                            {toast.description && <div className="text-sm opacity-90">{toast.description}</div>}
                        </div>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="ml-4 -mt-1 -mr-2 p-1 rounded-md opacity-70 hover:opacity-100 hover:bg-black/20 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    )
}
