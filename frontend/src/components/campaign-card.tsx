import Link from "next/link";
import type { Campaign } from "@/api/types";
import type { PropsWithClassname } from "@/types";
import { cn } from "@/utils";
import { CampaignDescription } from "./campaign-description";
import { CampaignStateBadge } from "./campaign-state-badge";

type CampaignCardProps = PropsWithClassname & {
  campaign: Campaign;
};

export function CampaignCard({ campaign, className }: CampaignCardProps) {
  return (
    <Link
      href={`/campaigns/${campaign.id}`}
      prefetch={false}
      className={cn(
        "group block rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/60 dark:focus-visible:ring-zinc-100/20",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-zinc-900 group-hover:text-zinc-700 dark:text-zinc-50 dark:group-hover:text-zinc-200">
            {campaign.name}
          </h2>
          <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
            Campaign #{campaign.id}
          </p>
        </div>
        <CampaignStateBadge state={campaign.state} />
      </div>

      <CampaignDescription
        campaign={campaign}
        variant="compact"
        className="mt-3"
      />
    </Link>
  );
}
