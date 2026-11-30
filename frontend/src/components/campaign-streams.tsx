"use client";

import { useMemo, useState } from "react";
import type { Offer, OfferStream, Stream } from "@/api/types";
import { Button } from "@/components/button";
import {
  SearchSelect,
  type SearchSelectOption,
} from "@/components/search-select";
import { useCampaignStreams } from "@/hooks/use-campaign-streams";
import { isGoogleRedirectStream, streamFallbackCountry } from "@/streams";
import { cn } from "@/utils";

function PaperclipIcon({ pinned }: { pinned: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "size-4",
        pinned
          ? "text-zinc-900 dark:text-zinc-100"
          : "text-zinc-400 dark:text-zinc-500",
      )}
    >
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

function AddOfferControl({
  stream,
  offers,
  offersById,
  isBusy,
  onAddOffer,
}: {
  stream: Stream;
  offers: Offer[];
  offersById: Map<number, Offer>;
  isBusy: boolean;
  onAddOffer: (streamId: number, offer: Offer) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);

  const options = useMemo<SearchSelectOption<number>[]>(() => {
    const existing = new Set(stream.offers.map((offer) => offer.offer_id));

    return offers
      .filter((offer) => !existing.has(offer.id))
      .map((offer) => ({
        value: offer.id,
        label: `${offer.name} (#${offer.id})`,
      }));
  }, [offers, stream.offers]);

  const add = () => {
    if (selected === null) return;

    const offer = offersById.get(selected);
    if (!offer) return;

    onAddOffer(stream.id, offer);
    setSelected(null);
  };

  return (
    <div className="flex flex-col gap-2 rounded-b-xl border-t border-zinc-200 bg-zinc-50/60 p-3 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-950/30">
      <div className="min-w-0 flex-1">
        <SearchSelect
          options={options}
          value={selected}
          onChange={(value) => setSelected(value)}
          placeholder="Search offers to add..."
          noOptionsMessage={
            offers.length === 0
              ? "No offers available"
              : "All offers are already in this stream"
          }
          isDisabled={isBusy}
        />
      </div>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={add}
        disabled={selected === null || isBusy}
      >
        Add offer
      </Button>
    </div>
  );
}

function OfferRow({
  stream,
  offer,
  offerMeta,
  pinned,
  isBusy,
  onTogglePin,
  onRemove,
  onRestore,
}: {
  stream: Stream;
  offer: OfferStream;
  offerMeta?: Offer;
  pinned: boolean;
  isBusy: boolean;
  onTogglePin: (streamId: number, offerId: number) => void;
  onRemove: (streamId: number, offerId: number) => void;
  onRestore: (streamId: number, offerId: number) => void;
}) {
  const active = offer.state === "active";
  const countries = offerMeta?.country?.length
    ? offerMeta.country.join(", ")
    : "—";

  return (
    <tr
      className={cn(
        "align-top",
        !active &&
          "bg-zinc-50 opacity-60 dark:bg-zinc-950/40",
      )}
    >
      <td className="px-4 py-3">
        <div
          className={cn(
            "font-medium",
            active
              ? "text-zinc-900 dark:text-zinc-100"
              : "text-zinc-400 dark:text-zinc-500",
          )}
        >
          {offerMeta?.name ?? `Offer #${offer.offer_id}`}
        </div>
        <div
          className={cn(
            "mt-0.5 text-xs",
            active
              ? "text-zinc-500 dark:text-zinc-400"
              : "text-zinc-400 dark:text-zinc-600",
          )}
        >
          #{offer.offer_id}
          {active ? null : " · removed"}
        </div>
      </td>
      <td
        className={cn(
          "px-4 py-3",
          active
            ? "text-zinc-600 dark:text-zinc-300"
            : "text-zinc-400 dark:text-zinc-600",
        )}
      >
        {countries}
      </td>
      <td
        className={cn(
          "px-4 py-3 font-mono tabular-nums",
          active
            ? "text-zinc-900 dark:text-zinc-100"
            : "text-zinc-400 dark:text-zinc-600",
        )}
      >
        {offer.share}%
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          {active ? (
            <button
              type="button"
              aria-label={pinned ? "Unpin share" : "Pin share"}
              aria-pressed={pinned}
              title={
                pinned
                  ? "Share is pinned. Click to unpin."
                  : "Pin share so it does not change."
              }
              disabled={isBusy}
              onClick={() => onTogglePin(stream.id, offer.offer_id)}
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-zinc-100 disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-zinc-800",
                pinned
                  ? "text-zinc-900 dark:text-zinc-100"
                  : "text-zinc-400 dark:text-zinc-500",
              )}
            >
              <PaperclipIcon pinned={pinned} />
            </button>
          ) : null}

          {active ? (
            <Button
              variant="danger"
              size="sm"
              disabled={isBusy}
              onClick={() => onRemove(stream.id, offer.offer_id)}
            >
              Remove
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={isBusy}
              onClick={() => onRestore(stream.id, offer.offer_id)}
            >
              Bring back
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function StreamCard({
  stream,
  offers,
  offersById,
  isBusy,
  isPinned,
  onTogglePin,
  onRemoveOffer,
  onRestoreOffer,
  onAddOffer,
}: {
  stream: Stream;
  offers: Offer[];
  offersById: Map<number, Offer>;
  isBusy: boolean;
  isPinned: (streamId: number, offerId: number) => boolean;
  onTogglePin: (streamId: number, offerId: number) => void;
  onRemoveOffer: (streamId: number, offerId: number) => void;
  onRestoreOffer: (streamId: number, offerId: number) => void;
  onAddOffer: (streamId: number, offer: Offer) => void;
}) {
  const googleRedirect = isGoogleRedirectStream(stream);
  const country = googleRedirect ? streamFallbackCountry(stream) : null;

  return (
    <article className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {stream.name}
          </h3>
          {googleRedirect ? (
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              Google redirect
            </span>
          ) : null}
        </div>

        {country ? (
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Traffic is filtered by {country} and redirected to google.com.
          </p>
        ) : null}
      </header>

      {googleRedirect ? (
        <div className="rounded-b-xl px-4 py-6 text-sm text-zinc-500 dark:text-zinc-400">
          This fallback stream has no offers. Visitors from {country} are sent
          to google.com.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-950/40 dark:text-zinc-400">
                <tr>
                  <th scope="col" className="px-4 py-2.5">
                    Offer
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Country
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Share
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {stream.offers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400"
                    >
                      No offers in this stream yet.
                    </td>
                  </tr>
                ) : (
                  stream.offers.map((offer) => (
                    <OfferRow
                      key={offer.id}
                      stream={stream}
                      offer={offer}
                      offerMeta={offersById.get(offer.offer_id)}
                      pinned={isPinned(stream.id, offer.offer_id)}
                      isBusy={isBusy}
                      onTogglePin={onTogglePin}
                      onRemove={onRemoveOffer}
                      onRestore={onRestoreOffer}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          <AddOfferControl
            stream={stream}
            offers={offers}
            offersById={offersById}
            isBusy={isBusy}
            onAddOffer={onAddOffer}
          />
        </>
      )}
    </article>
  );
}

function StreamsSkeleton() {
  return (
    <div className="mt-4 space-y-4" aria-hidden="true">
      {Array.from({ length: 2 }, (_, index) => (
        <div
          key={index}
          className="h-44 animate-pulse rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        />
      ))}
    </div>
  );
}

export function CampaignStreams({ campaignId }: { campaignId: number }) {
  const {
    streams,
    offers,
    offersById,
    status,
    loadError,
    actionError,
    isRefreshing,
    isPushing,
    hasChanges,
    retry,
    refresh,
    push,
    cancel,
    removeOffer,
    restoreOffer,
    addOffer,
    isPinned,
    togglePin,
  } = useCampaignStreams(campaignId);

  const isBusy = isRefreshing || isPushing;

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Streams
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Flows of this campaign and the offers inside them.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Streams are created automatically together with the campaign. */}
          {/*
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void addStream()}
            disabled={isBusy || status !== "ready"}
          >
            {isAddingStream ? "Adding..." : "Add stream"}
          </Button>
          */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void refresh()}
            disabled={isBusy || status !== "ready"}
          >
            {isRefreshing ? "Fetching..." : "Fetch streams from Keitaro"}
          </Button>
          <Button
            size="sm"
            onClick={() => void push()}
            disabled={!hasChanges || isBusy}
          >
            {isPushing ? "Pushing..." : "Push to Keitaro"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={cancel}
            disabled={!hasChanges || isBusy}
          >
            Cancel
          </Button>
        </div>
      </div>

      {actionError ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200"
        >
          {actionError.message}
        </div>
      ) : null}

      {hasChanges ? (
        <div
          role="status"
          className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
        >
          You have unsaved offer changes. Push them to Keitaro or cancel.
        </div>
      ) : null}

      {status === "loading" ? <StreamsSkeleton /> : null}

      {status === "error" ? (
        <div
          role="alert"
          className="mt-4 flex flex-col items-center rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center dark:border-red-900/50 dark:bg-red-950/30"
        >
          <h3 className="text-base font-semibold text-red-900 dark:text-red-200">
            Couldn&apos;t load streams
          </h3>
          <p className="mt-1 max-w-md text-sm text-red-700 dark:text-red-300">
            {loadError?.message ?? "Something went wrong."}
          </p>
          <Button variant="secondary" className="mt-5" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : null}

      {status === "ready" && streams.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            No streams yet
          </h3>
          <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
            Streams are created automatically when a campaign is created.
          </p>
        </div>
      ) : null}

      {status === "ready" && streams.length > 0 ? (
        <div className="mt-4 space-y-4">
          {streams.map((stream) => (
            <StreamCard
              key={stream.id}
              stream={stream}
              offers={offers}
              offersById={offersById}
              isBusy={isBusy}
              isPinned={isPinned}
              onTogglePin={togglePin}
              onRemoveOffer={removeOffer}
              onRestoreOffer={restoreOffer}
              onAddOffer={addOffer}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
