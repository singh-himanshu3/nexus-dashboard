import { useState, useEffect, useCallback, useRef } from "react";

function toMessage(err) {
  if (err instanceof Error) return err.message || "Something went wrong";
  if (typeof err === "string" && err) return err;
  return "Something went wrong";
}

export function useApi(fetcher, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorObject, setErrorObject] = useState(null);

  const controllerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  const execute = useCallback(async () => {
    // Cancel any in-flight request so a slow earlier response cannot land
    // after a newer one and show data for the wrong query.
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    setErrorObject(null);

    try {
      const result = await fetcher({ signal: controller.signal });
      if (controller.signal.aborted || !mountedRef.current) return;
      setData(result);
      setLoading(false);
    } catch (err) {
      if (err?.name === "AbortError" || controller.signal.aborted || !mountedRef.current) return;
      // Keep the original error in the console (and available to consumers) so
      // a stack trace or HTTP status is not lost behind the display message.
      console.error("useApi: fetcher failed", err);
      setErrorObject(err instanceof Error ? err : new Error(toMessage(err), { cause: err }));
      setError(toMessage(err));
      setLoading(false);
    }
    // We intentionally disable exhaustive-deps here because the fetcher
    // might be re-created on every render if not wrapped in useCallback by the consumer.
    // The consumer controls re-fetching via the dependencies array.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, loading, error, errorObject, refetch: execute };
}
