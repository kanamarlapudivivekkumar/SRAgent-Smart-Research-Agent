"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { Toaster } from "@/components/ui/toast";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-primary">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 bg-background relative z-10">
        <TopBar />
        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="flex-1 overflow-hidden relative flex flex-col"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
      <Toaster />
    </div>
  );
}
