import type { PropsWithClassname } from "@/types";
import { cn } from "@/utils";
import type { PropsWithChildren } from "react";

export function Main({ children, className }: PropsWithChildren & PropsWithClassname) {
  return (
    <main
      className={cn(
        "mx-auto min-h-dvh w-full max-w-5xl border-x border-zinc-200 bg-zinc-50 px-4 py-8 sm:px-8 dark:border-zinc-800 dark:bg-zinc-950",
        className,
      )}
    >
      {children}
    </main>
  )
}
