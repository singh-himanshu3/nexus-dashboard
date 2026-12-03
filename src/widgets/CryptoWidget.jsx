import { useState, useEffect } from "react";
import { useApi } from "../hooks/useApi";
import { useDebounce } from "../hooks/useDebounce";
import { RefreshCw, Search } from "lucide-react";

const SYMBOL_PATTERN = /^[A-Z0-9]{1,20}$/;

export default function CryptoWidget({ widget }) {
  const [coin, setCoin] = useState(() => {
    return localStorage.getItem(`crypto-${widget?.instanceId}`) || "BTC";
  });
  const [symbolInput, setSymbolInput] = useState(coin);

  const handleSearch = (e) => {
    e.preventDefault();
    setCoin(symbolInput);
  };

  useEffect(() => {
    if (widget?.instanceId) {
      localStorage.setItem(`crypto-${widget.instanceId}`, coin);
    }
  }, [coin, widget?.instanceId]);

  const debouncedCoin = useDebounce(coin, 600);

  const { data, loading, error, refetch } = useApi(async () => {
    const ticker = debouncedCoin.trim().toUpperCase();
    if (!ticker) throw new Error("Enter a coin ticker");
    if (!SYMBOL_PATTERN.test(ticker)) throw new Error(`Invalid coin ticker: ${ticker}`);

    const symbol = `${ticker}USDT`;
    const url = new URL("https://api.binance.com/api/v3/ticker/price");
    url.searchParams.set("symbol", symbol);
    const res = await fetch(url);
    
    if (res.status === 400) throw new Error(`Invalid coin pair: ${symbol}`);
    if (!res.ok) throw new Error("Failed to fetch price");
    
    return res.json();
  }, [debouncedCoin]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (error) return; // Don't auto-refresh if there's an error (like invalid coin)
    
    const interval = setInterval(() => {
      refetch();
    }, 30000);

    return () => clearInterval(interval);
  }, [refetch, error]);

  const price = data?.price 
    ? parseFloat(data.price).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) 
    : '$---';

  return (
    <div className="flex flex-col h-full relative group">
      {/* Header controls */}
      <div className="relative mb-2 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-orange-600 dark:text-orange-500" />
          <form onSubmit={handleSearch}>
            <input
              type="text"
              value={symbolInput}
              onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
              placeholder="Search token (e.g., SOL)"
              className="w-full text-sm pl-7 pr-2 py-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-none focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all placeholder-slate-400 dark:placeholder-slate-500 uppercase"
            />
          </form>
        </div>
        <button 
          onClick={refetch}
          className="p-1 text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 transition-colors focus:outline-none"
          title="Refresh"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {loading && !data ? (
        <div className="animate-pulse space-y-3 mt-2">
          <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
        </div>
      ) : error ? (
        <div className="text-sm text-red-500 dark:text-red-400 mt-2">{error}</div>
      ) : (
        <div className="mt-2 flex-1 flex flex-col justify-center">
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 transition-colors">{price}</div>
          <div className="text-emerald-500 dark:text-emerald-400 text-sm font-semibold mt-1 flex items-center gap-1 transition-colors">
            <span>{debouncedCoin.toUpperCase()} / USDT</span>
          </div>
        </div>
      )}
    </div>
  );
}
