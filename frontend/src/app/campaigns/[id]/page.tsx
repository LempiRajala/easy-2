"use client";

import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getCampaign } from "@/api";
import type { Campaign } from "@/api/types";
import { BackToCampaignsButton } from "@/components/back-to-campaigns";
import { Button } from "@/components/button";
import { CampaignDescription } from "@/components/campaign-description";
import { CampaignStreams } from "@/components/campaign-streams";
import { Header, HeaderText } from "@/components/header";
import { Main } from "@/components/main";

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

function CampaignSkeleton() {
  return (
    <div aria-hidden="true" className="mt-8 space-y-4">
      <div className="h-8 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-4 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-8 h-64 animate-pulse rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
    </div>
  );
}

function CampaignError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="mt-8 flex flex-col items-center rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center dark:border-red-900/50 dark:bg-red-950/30"
    >
      <h1 className="text-lg font-semibold text-red-900 dark:text-red-200">
        Couldn&apos;t load campaign
      </h1>
      <p className="mt-1 max-w-md text-sm text-red-700 dark:text-red-300">
        {message}
      </p>
      {onRetry ? (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

function CampaignPageContent() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const invalidId = !Number.isInteger(id) || id <= 0;

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (invalidId) return;

    let active = true;

    getCampaign(id).then(
      (result) => {
        if (active) {
          setCampaign(result);
          setError(null);
          setIsLoading(false);
        }
      },
      (cause) => {
        if (active) {
          setCampaign(null);
          setError(toError(cause));
          setIsLoading(false);
        }
      },
    );

    return () => {
      active = false;
    };
  }, [attempt, id, invalidId]);

  const retry = () => {
    setIsLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  };

  if (invalidId) {
    return <CampaignError message="Invalid campaign id." />;
  }

  if (isLoading) {
    return <CampaignSkeleton />;
  }

  if (error || !campaign) {
    return (
      <CampaignError
        message={error?.message ?? "Something went wrong."}
        onRetry={retry}
      />
    );
  }

  return (
    <>
      <Header>
        <HeaderText
          title={campaign.name}
          description={`Campaign #${campaign.id}`}
        />
      </Header>

      <section className="mt-8 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <CampaignDescription campaign={campaign} />
      </section>

      <CampaignStreams key={campaign.id} campaignId={campaign.id} />
    </>
  );
}

export default function CampaignPage() {
  return (
    <Main>
      <BackToCampaignsButton className="mb-6" />
      <Suspense fallback={<CampaignSkeleton />}>
        <CampaignPageContent />
      </Suspense>
    </Main>
  );
}
