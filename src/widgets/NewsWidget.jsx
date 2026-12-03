import { useApi } from "../hooks/useApi";
import { RefreshCw } from "lucide-react";
import { safeExternalUrl } from "../utils/url";

export default function NewsWidget() {
  const { data, loading, error, refetch } = useApi(async () => {
    // 1. Fetch top story IDs
    const res = await fetch("https://hacker-news.firebaseio.com/v0/topstories.json");
    if (!res.ok) throw new Error("Failed to fetch top stories");
    const ids = await res.json();
    if (!Array.isArray(ids)) throw new Error("Unexpected response from Hacker News");
    
    // 2. Fetch the top 5 stories in parallel
    const top5Ids = ids.slice(0, 5).map(Number).filter(Number.isInteger);
    const stories = await Promise.all(
      top5Ids.map(async (id) => {
        const itemRes = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
        return itemRes.json();
      })
    );
    return stories;
  }, []);

  const stories = data || [];

  return (
    <div className="flex flex-col h-full relative group">
      {/* Refresh Button */}
      <button 
        onClick={refetch}
        className="absolute top-0 right-0 p-1 text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 opacity-0 group-hover:opacity-100 transition-all focus:outline-none"
        title="Refresh"
      >
        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
      </button>

      {loading && !data ? (
        <div className="animate-pulse space-y-4 mt-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i}>
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4 mb-1"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-sm text-red-500 mt-4">{error}</div>
      ) : (
        <div className="space-y-4 mt-4 overflow-y-auto pr-2">
          {stories.map((story) => (
            <div key={story?.id} className="group cursor-pointer">
              <a href={safeExternalUrl(story?.url)} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2">
                {story?.title}
              </a>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                {story?.score} points by {story?.by}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
