import { PropsWithChildren } from "react"

export function Header({ children }: PropsWithChildren) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      {children}
    </header>
  )
}

export function HeaderText({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        {description}
      </p>
    </div>
  )
}