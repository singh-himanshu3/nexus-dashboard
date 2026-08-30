import { useState, useEffect, useRef, useCallback } from "react";

export function useApi(fetcher, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  // Consumers pass an inline async function, so the fetcher is read through a
  // ref instead of being a dependency — otherwise every render refetches.
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  // A serialized key gives the effect a fixed-size dependency list whatever the
  // consumer passes, and re-runs only when the values actually change.
  const dependencyKey = JSON.stringify(dependencies);

  useEffect(() => {
    const controller = new AbortController();

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetcherRef.current({ signal: controller.signal });
        if (!controller.signal.aborted) setData(result);
      } catch (err) {
        // Aborted requests were superseded or unmounted: their result and their
        // failure are both irrelevant, so they never touch state.
        if (controller.signal.aborted) return;
        setError(err.message || "Something went wrong");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    run();

    return () => controller.abort();
  }, [dependencyKey, reloadToken]);

  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  return { data, loading, error, refetch };
}
