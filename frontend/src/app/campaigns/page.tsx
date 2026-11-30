"use client";

import { Button } from "@/components/button";
import { CampaignCard } from "@/components/campaign-card";
import { Header, HeaderText } from "@/components/header";
import { Main } from "@/components/main";
import { useCampaigns } from "@/hooks/use-campaigns";

export default function CampaignsPage() {
  const {
    campaigns,
    status,
    error,
    isLoadingMore,
    hasMore,
    loadMoreError,
    sentinelRef,
    retry,
    retryLoadMore,
  } = useCampaigns();

  const isInitialLoading = status === "idle" || status === "loading";

  return (
    <Main>
      <Header>
        <HeaderText
          title="Campaigns"
          description="All campaigns from Keitaro."
        />
        <Button href="/campaigns/new">
          Create campaign
        </Button>
      </Header>

      <section className="mt-8" aria-busy={isInitialLoading || isLoadingMore}>
        {isInitialLoading ? <CampaignListSkeleton /> : null}

        {status === "error" ? (
          <div
            role="alert"
            className="flex flex-col items-center rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center dark:border-red-900/50 dark:bg-red-950/30"
          >
            <h2 className="text-lg font-semibold text-red-900 dark:text-red-200">
              Couldn&apos;t load campaigns
            </h2>
            <p className="mt-1 max-w-md text-sm text-red-700 dark:text-red-300">
              {error?.message ?? "Something went wrong."}
            </p>
            <Button variant="secondary" className="mt-6" onClick={retry}>
              Try again
            </Button>
          </div>
        ) : null}

        {status === "ready" && campaigns.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold">No campaigns yet</h2>
            <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
              Create your first campaign to see it here.
            </p>
          </div>
        ) : null}

        {campaigns.length > 0 ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              {campaigns.map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>

            {hasMore ? (
              <div ref={sentinelRef} className="h-px" aria-hidden="true" />
            ) : null}

            {isLoadingMore ? (
              <p
                role="status"
                className="mt-6 flex items-center justify-center gap-2 text-sm text-zinc-500 dark:text-zinc-400"
              >
                <span className="size-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700 dark:border-zinc-700 dark:border-t-zinc-200" />
                Loading more campaigns...
              </p>
            ) : null}

            {loadMoreError ? (
              <div
                role="alert"
                className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-zinc-500 dark:text-zinc-400"
              >
                <span>Couldn&apos;t load more campaigns.</span>
                <Button variant="secondary" size="sm" onClick={retryLoadMore}>
                  Try again
                </Button>
              </div>
            ) : null}

            {!hasMore && !isLoadingMore && !loadMoreError ? (
              <p className="mt-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
                You&apos;ve reached the end of the list.
              </p>
            ) : null}
          </>
        ) : null}
      </section>
    </Main>
  );
}

function CampaignListSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="h-32 animate-pulse rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-2 h-3 w-1/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-6 h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}
