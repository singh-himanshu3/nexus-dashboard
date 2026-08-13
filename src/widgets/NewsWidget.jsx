import { useApi } from "../hooks/useApi";
import { RefreshCw } from "lucide-react";
import { fetchJson } from "../utils/http";

export default function NewsWidget() {
  const { data, loading, error, refetch } = useApi(async ({ signal }) => {
    // 1. Fetch top story IDs
    const ids = await fetchJson("https://hacker-news.firebaseio.com/v0/topstories.json", {
      signal,
      label: "Top stories",
    });
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new Error("Hacker News returned no stories");
    }
    
    // 2. Fetch the top 5 stories in parallel. A single bad item should not blank
    // the whole widget, so failures are logged and skipped — unless every item
    // fails, which is a real error worth surfacing.
    const top5Ids = ids.slice(0, 5);
    const results = await Promise.allSettled(
      top5Ids.map((id) =>
        fetchJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
          signal,
          label: `Story ${id}`,
        })
      )
    );

    const aborted = results.find((r) => r.status === "rejected" && r.reason?.name === "AbortError");
    if (aborted) throw aborted.reason;

    results
      .filter((r) => r.status === "rejected")
      .forEach((r) => console.error("NewsWidget: story fetch failed", r.reason));

    const stories = results
      .filter((r) => r.status === "fulfilled" && r.value)
      .map((r) => r.value);

    if (stories.length === 0) {
      throw new Error("Failed to load any stories");
    }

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
              <a href={story?.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2">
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
