import type { PropsWithClassname } from "@/types";
import { cn } from "@/utils";
import type { PropsWithChildren } from "react";

export function Body({ children, className }: PropsWithChildren & PropsWithClassname) {
  return (
    <body
      className={cn(
        "min-h-dvh bg-zinc-100 font-sans text-zinc-900 antialiased dark:bg-black dark:text-zinc-50",
        className,
      )}
    >
      {children}
    </body>
  )
}
