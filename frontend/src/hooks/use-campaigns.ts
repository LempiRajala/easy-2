"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getCampaigns } from "@/api";
import type { Campaign } from "@/api/types";

const PAGE_SIZE = 20;
const INITIAL_REQUEST_DELAY_MS = 150;

type Status = "idle" | "loading" | "ready" | "error";

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

function withoutSeen(campaigns: Campaign[], seen: Set<number>) {
  return campaigns.filter((campaign) => !seen.has(campaign.id));
}

export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<Error | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [loadMoreError, setLoadMoreError] = useState<Error | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const seenIdsRef = useRef(new Set<number>());
  const offsetRef = useRef(0);
  const hasMoreRef = useRef(true);
  const loadingRef = useRef(false);

  const loadFirstPage = useCallback(async () => {
    if (loadingRef.current) return;

    loadingRef.current = true;
    // Keep the existing list visible when refreshing a page that is already
    // loaded (e.g. after returning via browser back); only show the skeleton
    // when there is nothing to display yet.
    setStatus((current) => (current === "ready" ? "ready" : "loading"));
    setError(null);
    setLoadMoreError(null);
    setHasMore(true);

    seenIdsRef.current.clear();
    offsetRef.current = 0;
    hasMoreRef.current = true;

    try {
      const page = await getCampaigns({ offset: 0, limit: PAGE_SIZE });
      const unique = withoutSeen(page, seenIdsRef.current);

      unique.forEach((campaign) => seenIdsRef.current.add(campaign.id));
      setCampaigns(unique);

      offsetRef.current = page.length;

      const next = page.length >= PAGE_SIZE && unique.length > 0;
      hasMoreRef.current = next;
      setHasMore(next);
      setStatus("ready");
    } catch (cause) {
      setError(toError(cause));
      setStatus("error");
    } finally {
      loadingRef.current = false;
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;

    loadingRef.current = true;
    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const page = await getCampaigns({
        offset: offsetRef.current,
        limit: PAGE_SIZE,
      });
      const unique = withoutSeen(page, seenIdsRef.current);

      unique.forEach((campaign) => seenIdsRef.current.add(campaign.id));
      if (unique.length > 0) {
        setCampaigns((current) => [...current, ...unique]);
      }

      offsetRef.current += page.length;

      // Stop when the server has nothing left. A page without new unique
      // campaigns also means we have reached the end (or the API ignored
      // offset), so there is no point in requesting it again.
      const next = page.length >= PAGE_SIZE && unique.length > 0;
      hasMoreRef.current = next;
      setHasMore(next);
    } catch (cause) {
      hasMoreRef.current = false;
      setHasMore(false);
      setLoadMoreError(toError(cause));
    } finally {
      loadingRef.current = false;
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    // This effect also runs again when the page becomes visible after a
    // back/forward navigation: Next.js keeps routes mounted with <Activity>,
    // so without re-fetching here the list would show stale campaigns.
    // The small delay deduplicates the double effect invocation in
    // development and avoids a request burst on the first render.
    const timer = setTimeout(() => {
      void loadFirstPage();
    }, INITIAL_REQUEST_DELAY_MS);

    return () => clearTimeout(timer);
  }, [loadFirstPage]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || status !== "ready" || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadMore();
        }
      },
      { rootMargin: "400px 0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore, status]);

  const retry = useCallback(() => {
    void loadFirstPage();
  }, [loadFirstPage]);

  const retryLoadMore = useCallback(() => {
    hasMoreRef.current = true;
    setHasMore(true);
    void loadMore();
  }, [loadMore]);

  return {
    campaigns,
    status,
    error,
    isLoadingMore,
    hasMore,
    loadMoreError,
    sentinelRef,
    retry,
    retryLoadMore,
  };
}
