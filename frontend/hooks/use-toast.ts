import { create } from "zustand"

export type ToastType = "success" | "error" | "default"

export interface ToastMessage {
    id: string
    title?: string
    description?: string
    type: ToastType
}

interface ToastStore {
    toasts: ToastMessage[]
    toast: (toast: Omit<ToastMessage, "id">) => void
    removeToast: (id: string) => void
}

export const useToast = create<ToastStore>((set) => ({
    toasts: [],
    toast: (t) => {
        const id = Math.random().toString(36).slice(2)
        set((state) => ({ toasts: [...state.toasts, { ...t, id }] }))
        setTimeout(() => {
            set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
        }, 5000)
    },
    removeToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}))
