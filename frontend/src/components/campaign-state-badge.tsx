import type { EntityState } from "@/api/types";
import { cn } from "@/utils";

const stateStyles: Record<EntityState, string> = {
  active:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  disabled:
    "bg-zinc-100 text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-300",
  deleted: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

export function CampaignStateBadge({
  state,
  className,
}: {
  state: EntityState;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        stateStyles[state] ?? stateStyles.disabled,
        className,
      )}
    >
      {state}
    </span>
  );
}
