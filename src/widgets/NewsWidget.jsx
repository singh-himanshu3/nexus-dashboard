import { useApi } from "../hooks/useApi";
import RefreshButton from "../components/widget/RefreshButton";
import WidgetState, { SkeletonBlock } from "../components/widget/WidgetState";
import { fetchJson } from "../utils/fetchJson";

const STORY_COUNT = 5;

export default function NewsWidget() {
  const { data, loading, error, refetch } = useApi(async () => {
    // 1. Fetch top story IDs
    const ids = await fetchJson("https://hacker-news.firebaseio.com/v0/topstories.json", {
      errorMessage: "Failed to fetch top stories",
    });

    // 2. Fetch the leading stories in parallel
    return Promise.all(
      ids
        .slice(0, STORY_COUNT)
        .map((id) => fetchJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`))
    );
  }, []);

  const stories = data || [];

  return (
    <div className="flex flex-col h-full relative group">
      <RefreshButton
        onRefresh={refetch}
        loading={loading}
        size={16}
        className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100"
      />

      <WidgetState
        loading={loading}
        error={error}
        hasData={!!data}
        skeleton={
          <div className="animate-pulse space-y-4 mt-4">
            {Array.from({ length: STORY_COUNT }, (_, i) => (
              <div key={i}>
                <SkeletonBlock className="h-4 w-3/4 mb-1" />
                <SkeletonBlock className="h-3 w-1/4" />
              </div>
            ))}
          </div>
        }
      >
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
      </WidgetState>
    </div>
  );
}
