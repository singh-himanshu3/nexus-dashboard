import { useEffect } from "react";
import { useApi } from "../hooks/useApi";
import { useWidgetSearch } from "../hooks/useWidgetSearch";
import WidgetSearchBar from "../components/widget/WidgetSearchBar";
import WidgetState, { SkeletonBlock } from "../components/widget/WidgetState";
import { fetchJson } from "../utils/fetchJson";

const REFRESH_INTERVAL_MS = 30000;

export default function CryptoWidget({ widget }) {
  const { debouncedQuery, inputValue, onInputChange, submitSearch } = useWidgetSearch({
    storagePrefix: "crypto",
    instanceId: widget?.instanceId,
    defaultValue: "BTC",
    transform: (raw) => raw.toUpperCase(),
  });

  const { data, loading, error, refetch } = useApi(async () => {
    if (!debouncedQuery.trim()) throw new Error("Enter a coin ticker");

    const symbol = `${debouncedQuery.toUpperCase()}USDT`;
    return fetchJson(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`, {
      errorMessage: "Failed to fetch price",
      statusErrors: { 400: `Invalid coin pair: ${symbol}` },
    });
  }, [debouncedQuery]);

  // Auto-refresh, unless the current ticker is invalid
  useEffect(() => {
    if (error) return;

    const interval = setInterval(refetch, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refetch, error]);

  const price = data?.price
    ? parseFloat(data.price).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
    : '$---';

  return (
    <div className="flex flex-col h-full relative group">
      <WidgetSearchBar
        value={inputValue}
        onChange={onInputChange}
        onSubmit={submitSearch}
        placeholder="Search token (e.g., SOL)"
        loading={loading}
        onRefresh={refetch}
        uppercase
      />

      <WidgetState
        loading={loading}
        error={error}
        hasData={!!data}
        skeleton={
          <div className="animate-pulse space-y-3 mt-2">
            <SkeletonBlock className="h-10 w-32" />
            <SkeletonBlock className="h-4 w-16" />
          </div>
        }
      >
        <div className="mt-2 flex-1 flex flex-col justify-center">
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 transition-colors">{price}</div>
          <div className="text-emerald-500 dark:text-emerald-400 text-sm font-semibold mt-1 flex items-center gap-1 transition-colors">
            <span>{debouncedQuery.toUpperCase()} / USDT</span>
          </div>
        </div>
      </WidgetState>
    </div>
  );
}
