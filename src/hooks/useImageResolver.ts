"use client";

import { useEffect, useRef, useState } from "react";
import { useResolveWikiImagesMutation } from "../redux/feature/mrpApi";

export type ImageResolverState = {
  resolved: Record<string, string>;
  denied: Set<string>;
  loading: boolean;
};

type InternalState = {
  resolvedKey: string;
  resolved: Record<string, string>;
  denied: Set<string>;
};

const EMPTY_STATE: ImageResolverState = {
  resolved: {},
  denied: new Set(),
  loading: false,
};

const INITIAL_INTERNAL: InternalState = {
  resolvedKey: "",
  resolved: {},
  denied: new Set(),
};

/**
 * Resolve `image://<uuid>` references inside wiki content to direct serving paths.
 * Re-runs whenever the set of ids changes.
 */
export function useImageResolver(ids: string[]): ImageResolverState {
  const [internal, setInternal] = useState<InternalState>(INITIAL_INTERNAL);
  const [resolveWikiImages] = useResolveWikiImagesMutation();
  const reqId = useRef(0);

  // Stable key for dependency comparison (sorted, deduped).
  const key = Array.from(new Set(ids)).sort().join(",");

  useEffect(() => {
    if (!key) {
      return;
    }
    const myReq = ++reqId.current;
    const requestedIds = key.split(",");

    resolveWikiImages({ ids: requestedIds })
      .unwrap()
      .then((res) => {
        if (myReq !== reqId.current) return;
        const normalizedResolved: Record<string, string> = {};
        if (res?.resolved) {
          for (const [id, url] of Object.entries(res.resolved)) {
            normalizedResolved[id.toLowerCase()] = url;
          }
        }
        const normalizedDenied = new Set((res?.denied || []).map((id) => id.toLowerCase()));
        setInternal({
          resolvedKey: key,
          resolved: normalizedResolved,
          denied: normalizedDenied,
        });
      })
      .catch((err: unknown) => {
        if (myReq !== reqId.current) return;
        const status =
          err && typeof err === "object" && "status" in err
            ? (err as { status?: number | string }).status
            : undefined;
        console.warn("[useImageResolver] Failed to resolve wiki images:", status, err);
        const isForbidden = status === 401 || status === 403 || status === "401" || status === "403";
        setInternal({
          resolvedKey: key,
          resolved: {},
          denied: isForbidden ? new Set(requestedIds.map((id) => id.toLowerCase())) : new Set(),
        });
      });
  }, [key, resolveWikiImages]);

  if (!key) {
    return EMPTY_STATE;
  }
  if (internal.resolvedKey !== key) {
    return { resolved: {}, denied: EMPTY_STATE.denied, loading: true };
  }
  return {
    resolved: internal.resolved,
    denied: internal.denied,
    loading: false,
  };
}
