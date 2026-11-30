"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createStream,
  getCampaignStreams,
  getOffers,
  updateStream,
} from "@/api";
import type { Offer, OfferStream, Stream } from "@/api/types";
import { usePinnedOffers } from "@/hooks/use-pinned-offers";
import {
  distributeShares,
  nextFlowName,
  streamOffersSignature,
} from "@/streams";

type Status = "loading" | "ready" | "error";

type CampaignStreamsData = {
  streams: Stream[];
  offers: Offer[];
};

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

function cloneStreams(streams: Stream[]): Stream[] {
  return streams.map((stream) => ({
    ...stream,
    offers: stream.offers.map((offer) => ({ ...offer })),
  }));
}

function findDirtyStreams(
  streams: Stream[],
  snapshot: Stream[],
): Stream[] {
  const snapshotById = new Map(
    snapshot.map((stream) => [stream.id, stream]),
  );

  return streams.filter((stream) => {
    const saved = snapshotById.get(stream.id);
    if (!saved) return true;

    return (
      streamOffersSignature(stream.offers) !==
      streamOffersSignature(saved.offers)
    );
  });
}

export function useCampaignStreams(campaignId: number) {
  const [streams, setStreams] = useState<Stream[]>([]);
  const [snapshot, setSnapshot] = useState<Stream[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [actionError, setActionError] = useState<Error | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [isAddingStream, setIsAddingStream] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const { togglePin, unpin, isPinned, pinnedIdsForStream } =
    usePinnedOffers();

  const fetchData = useCallback(async (): Promise<CampaignStreamsData> => {
    const [nextStreams, nextOffers] = await Promise.all([
      getCampaignStreams(campaignId),
      getOffers(),
    ]);

    return { streams: nextStreams, offers: nextOffers };
  }, [campaignId]);

  const applyData = useCallback((data: CampaignStreamsData) => {
    setStreams(data.streams);
    setSnapshot(cloneStreams(data.streams));
    setOffers(data.offers);
    setStatus("ready");
  }, []);

  useEffect(() => {
    let active = true;

    fetchData().then(
      (data) => {
        if (!active) return;
        applyData(data);
      },
      (cause) => {
        if (!active) return;
        setLoadError(toError(cause));
        setStatus("error");
      },
    );

    return () => {
      active = false;
    };
  }, [applyData, attempt, fetchData]);

  const retry = useCallback(() => {
    setStatus("loading");
    setLoadError(null);
    setActionError(null);
    setAttempt((value) => value + 1);
  }, []);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    setActionError(null);

    try {
      applyData(await fetchData());
    } catch (cause) {
      setActionError(toError(cause));
    } finally {
      setIsRefreshing(false);
    }
  }, [applyData, fetchData]);

  const addStream = useCallback(async () => {
    setIsAddingStream(true);
    setActionError(null);

    try {
      await createStream({
        campaign_id: campaignId,
        name: nextFlowName(streams),
      });
      applyData(await fetchData());
    } catch (cause) {
      setActionError(toError(cause));
    } finally {
      setIsAddingStream(false);
    }
  }, [applyData, campaignId, fetchData, streams]);

  const dirtyStreams = useMemo(
    () => findDirtyStreams(streams, snapshot),
    [snapshot, streams],
  );

  const push = useCallback(async () => {
    if (dirtyStreams.length === 0) return;

    setIsPushing(true);
    setActionError(null);

    try {
      await Promise.all(
        dirtyStreams.map((stream) =>
          updateStream(stream.id, {
            offers: stream.offers.map((offer) => ({
              offer_id: offer.offer_id,
              share: offer.share,
              state:
                offer.state === "active"
                  ? ("active" as const)
                  : ("disabled" as const),
            })),
          }),
        ),
      );

      // Pull the canonical state back from Keitaro after saving.
      applyData(await fetchData());
    } catch (cause) {
      setActionError(toError(cause));
    } finally {
      setIsPushing(false);
    }
  }, [applyData, dirtyStreams, fetchData]);

  const cancel = useCallback(() => {
    setStreams(cloneStreams(snapshot));
    setActionError(null);
  }, [snapshot]);

  const mutateOffers = useCallback(
    (streamId: number, updater: (offers: OfferStream[]) => OfferStream[]) => {
      setStreams((current) =>
        current.map((stream) =>
          stream.id === streamId
            ? { ...stream, offers: updater(stream.offers) }
            : stream,
        ),
      );
    },
    [],
  );

  const removeOffer = useCallback(
    (streamId: number, offerId: number) => {
      const pinned = pinnedIdsForStream(streamId);

      mutateOffers(streamId, (current) =>
        distributeShares(
          current.map((offer) =>
            offer.offer_id === offerId
              ? { ...offer, state: "disabled" }
              : offer,
          ),
          pinned,
        ),
      );
    },
    [mutateOffers, pinnedIdsForStream],
  );

  const restoreOffer = useCallback(
    (streamId: number, offerId: number) => {
      const pinned = pinnedIdsForStream(streamId);

      // A disabled offer has no share, so a leftover pin would freeze it at 0.
      if (pinned.has(offerId)) {
        pinned.delete(offerId);
        unpin(streamId, offerId);
      }

      mutateOffers(streamId, (current) =>
        distributeShares(
          current.map((offer) =>
            offer.offer_id === offerId
              ? { ...offer, state: "active" }
              : offer,
          ),
          pinned,
        ),
      );
    },
    [mutateOffers, pinnedIdsForStream, unpin],
  );

  const addOffer = useCallback(
    (streamId: number, offer: Offer) => {
      const pinned = pinnedIdsForStream(streamId);

      mutateOffers(streamId, (current) => {
        if (current.some((item) => item.offer_id === offer.id)) {
          return current;
        }

        const nextOffer: OfferStream = {
          id: -offer.id,
          stream_id: streamId,
          offer_id: offer.id,
          state: "active",
          share: 0,
        };

        return distributeShares([...current, nextOffer], pinned);
      });
    },
    [mutateOffers, pinnedIdsForStream],
  );

  const offersById = useMemo(
    () => new Map(offers.map((offer) => [offer.id, offer])),
    [offers],
  );

  return {
    streams,
    offers,
    offersById,
    status,
    loadError,
    actionError,
    isRefreshing,
    isPushing,
    isAddingStream,
    dirtyStreams,
    hasChanges: dirtyStreams.length > 0,
    retry,
    refresh,
    push,
    cancel,
    addStream,
    removeOffer,
    restoreOffer,
    addOffer,
    isPinned,
    togglePin,
  };
}
