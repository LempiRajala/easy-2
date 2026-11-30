"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "campaign-manager:pinned-offers";
const EMPTY_PINS: PinnedMap = {};

type PinnedMap = Record<string, true>;

function pinKey(streamId: number, offerId: number) {
  return `${streamId}:${offerId}`;
}

function readPins(): PinnedMap {
  if (typeof window === "undefined") return EMPTY_PINS;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PINS;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return EMPTY_PINS;

    const result: PinnedMap = {};
    for (const [key, value] of Object.entries(
      parsed as Record<string, unknown>,
    )) {
      if (value === true && /^\d+:\d+$/.test(key)) {
        result[key] = true;
      }
    }
    return result;
  } catch {
    return EMPTY_PINS;
  }
}

function writePins(pins: PinnedMap) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pins));
  } catch {
    // Storage may be unavailable (private mode, quota); pins still work in memory.
  }
}

/**
 * A tiny external store keeps pins in sync between components and localStorage
 * without writing state synchronously from an effect.
 */
let currentPins: PinnedMap | null = null;
const listeners = new Set<() => void>();

function getPins(): PinnedMap {
  if (currentPins === null) {
    currentPins = readPins();
  }
  return currentPins;
}

function getServerPins(): PinnedMap {
  return EMPTY_PINS;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function updatePins(updater: (current: PinnedMap) => PinnedMap) {
  currentPins = updater(getPins());
  writePins(currentPins);
  for (const listener of listeners) listener();
}

/**
 * Pinned offers live in localStorage because the API has no field for them.
 */
export function usePinnedOffers() {
  const pins = useSyncExternalStore(subscribe, getPins, getServerPins);

  const togglePin = useCallback((streamId: number, offerId: number) => {
    updatePins((current) => {
      const next = { ...current };
      const key = pinKey(streamId, offerId);

      if (next[key]) {
        delete next[key];
      } else {
        next[key] = true;
      }

      return next;
    });
  }, []);

  const unpin = useCallback((streamId: number, offerId: number) => {
    updatePins((current) => {
      const key = pinKey(streamId, offerId);
      if (!current[key]) return current;

      const next = { ...current };
      delete next[key];
      return next;
    });
  }, []);

  const isPinned = useCallback(
    (streamId: number, offerId: number) =>
      pins[pinKey(streamId, offerId)] === true,
    [pins],
  );

  const pinnedIdsForStream = useCallback(
    (streamId: number) => {
      const prefix = `${streamId}:`;
      const ids = new Set<number>();

      for (const key of Object.keys(pins)) {
        if (!key.startsWith(prefix)) continue;

        const id = Number(key.slice(prefix.length));
        if (Number.isFinite(id)) ids.add(id);
      }

      return ids;
    },
    [pins],
  );

  return { togglePin, unpin, isPinned, pinnedIdsForStream };
}
