import { useEffect, useState, type DependencyList } from "react";

export const API_URL = "http://localhost:8080";

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Fetches JSON from `url` and returns it (or null while loading / on failure).
 * Re-fetches whenever any value in `deps` changes; skips when `url` is null.
 */
export function useFetch<T>(url: string | null, deps: DependencyList = []) {
  const [data, setData] = useState<T | null>(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    getJson<T>(url).then((result) => {
      if (!cancelled) setData(result);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return data;
}
