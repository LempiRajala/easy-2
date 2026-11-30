import type { Filter, OfferStream, Stream } from "@/api/types";

const FALLBACK_COUNTRY = "Australia";

/** Name of the automatically created fallback stream. */
export const GOOGLE_REDIRECT_STREAM_NAME = "google_redirect";
/** Name of the only editable stream created with a new campaign. */
export const DEFAULT_FLOW_NAME = "flow_1";

export function isGoogleRedirectStream(stream: Stream): boolean {
  return (
    stream.name.trim().toLowerCase() === GOOGLE_REDIRECT_STREAM_NAME
  );
}

/**
 * A stable representation of the offers that matter to Keitaro. Order is
 * ignored so that only real edits (state or share changes) mark a stream dirty.
 */
export function streamOffersSignature(offers: OfferStream[]): string {
  return offers
    .map((offer) => `${offer.offer_id}:${offer.state}:${offer.share}`)
    .sort()
    .join("|");
}

/**
 * Recalculates integer shares so that active offers always add up to 100.
 *
 * Pinned offers keep their current share, the remaining percentage is split
 * evenly between the other active offers. The remainder goes to the first
 * offers, e.g. 100 / 3 becomes 34 / 33 / 33. Disabled offers always get 0.
 */
export function distributeShares(
  offers: OfferStream[],
  pinnedOfferIds: Set<number>,
): OfferStream[] {
  const active = offers.filter((offer) => offer.state === "active");
  const pinned = active.filter((offer) =>
    pinnedOfferIds.has(offer.offer_id),
  );
  const flexible = active.filter(
    (offer) => !pinnedOfferIds.has(offer.offer_id),
  );

  const pinnedTotal = pinned.reduce((total, offer) => total + offer.share, 0);
  const remaining = Math.max(0, 100 - pinnedTotal);
  const base =
    flexible.length > 0 ? Math.floor(remaining / flexible.length) : 0;
  const remainder =
    flexible.length > 0 ? remaining - base * flexible.length : 0;

  const shares = new Map<number, number>();
  for (const offer of pinned) {
    shares.set(offer.offer_id, offer.share);
  }
  flexible.forEach((offer, index) => {
    shares.set(offer.offer_id, base + (index < remainder ? 1 : 0));
  });

  return offers.map((offer) => ({
    ...offer,
    share:
      offer.state === "active" ? (shares.get(offer.offer_id) ?? 0) : 0,
  }));
}

function countryCodeFromFilter(filter: Filter): string | null {
  for (const candidate of filter.payload ?? []) {
    if (typeof candidate !== "string") continue;

    const match = /^[a-zA-Z]{2}$/.exec(candidate.trim());
    if (match) return match[0].toUpperCase();
  }

  return null;
}

/**
 * A stream without offers has no destination, so Keitaro filters it by a
 * country and sends the rest of the traffic to Google. The API does not
 * expose a dedicated field for that country, so we read it from the stream
 * filters when possible and fall back to Australia otherwise.
 */
export function streamFallbackCountry(stream: Stream): string {
  const filters = [
    ...stream.filters.filter((filter) => /countr|geo/i.test(filter.name)),
    ...stream.filters,
  ];

  for (const filter of filters) {
    const code = countryCodeFromFilter(filter);
    if (!code) continue;

    try {
      const name = new Intl.DisplayNames(["en"], { type: "region" }).of(code);
      if (name) return name;
    } catch {
      // Intl.DisplayNames is not available in every runtime.
    }

    return code;
  }

  return FALLBACK_COUNTRY;
}

/** Generates the next free `flow_N` name for a campaign. */
export function nextFlowName(streams: { name: string }[]): string {
  let maxIndex = 0;

  for (const stream of streams) {
    const match = /^flow_(\d+)$/i.exec(stream.name);
    if (match) {
      maxIndex = Math.max(maxIndex, Number(match[1]));
    }
  }

  return `flow_${Math.max(maxIndex, streams.length) + 1}`;
}
