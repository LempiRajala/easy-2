"use client";

import { useCallback, useEffect, useState } from "react";

type ReferenceListState<T> = {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
};

/**
 * A module-level cache keeps the reference lists (offers, domains, groups and
 * traffic sources) alive between mounts so navigating away from the form and
 * back does not hit the API again.
 */
const cache = new Map<string, Promise<unknown>>();

function load<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const cached = cache.get(key);
  if (cached) return cached as Promise<T>;

  const promise = loader().catch((cause) => {
    // Do not cache failures: the next mount should be able to try again.
    cache.delete(key);
    throw cause;
  });

  cache.set(key, promise);
  return promise;
}

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

export function useReferenceList<T>(key: string, loader: () => Promise<T>) {
  const [state, setState] = useState<ReferenceListState<T>>({
    data: null,
    error: null,
    isLoading: true,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    load(key, loader).then(
      (data) => {
        if (active) {
          setState({ data, error: null, isLoading: false });
        }
      },
      (cause) => {
        if (active) {
          setState({ data: null, error: toError(cause), isLoading: false });
        }
      },
    );

    return () => {
      active = false;
    };
  }, [attempt, key, loader]);

  const retry = useCallback(() => {
    cache.delete(key);
    setState((current) => ({ ...current, error: null, isLoading: true }));
    setAttempt((value) => value + 1);
  }, [key]);

  return { ...state, retry };
}
