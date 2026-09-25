import { describe, it, expect, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useApi } from "./useApi";

describe("useApi", () => {
  it("starts in a loading state with no data", () => {
    const { result } = renderHook(() => useApi(() => new Promise(() => {})));

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("exposes the resolved value once the fetcher settles", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true });
    const { result } = renderHook(() => useApi(fetcher));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual({ ok: true });
    expect(result.current.error).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("exposes the rejection message as the error", async () => {
    const { result } = renderHook(() => useApi(() => Promise.reject(new Error("boom"))));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("boom");
    expect(result.current.data).toBeNull();
  });

  it("falls back to a generic error message when the rejection has none", async () => {
    const { result } = renderHook(() => useApi(() => Promise.reject(new Error(""))));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("Something went wrong");
  });

  it("refetches on demand and clears a previous error", async () => {
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce("second");
    const { result } = renderHook(() => useApi(fetcher, []));

    await waitFor(() => expect(result.current.error).toBe("boom"));

    await act(async () => {
      await result.current.refetch();
    });

    expect(result.current.data).toBe("second");
    expect(result.current.error).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("re-runs the fetcher when the dependency list changes", async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve("value"));
    const { rerender } = renderHook(({ dep }) => useApi(fetcher, [dep]), {
      initialProps: { dep: 1 },
    });

    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));

    rerender({ dep: 2 });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));

    rerender({ dep: 2 });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  });
});
