import { ExternalLink } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { useWidgetSearch } from "../hooks/useWidgetSearch";
import WidgetSearchBar from "../components/widget/WidgetSearchBar";
import WidgetState, { SkeletonBlock } from "../components/widget/WidgetState";
import { fetchJson } from "../utils/fetchJson";
import { ACCENT_ICON_BUTTON_CLASS } from "../constants/styles";

export default function GithubWidget({ widget }) {
  const { debouncedQuery, inputValue, onInputChange, submitSearch } = useWidgetSearch({
    storagePrefix: "github",
    instanceId: widget?.instanceId,
    defaultValue: "facebook",
  });

  const { data, loading, error, refetch } = useApi(async () => {
    if (!debouncedQuery.trim()) throw new Error("Enter a GitHub username");

    // Fetch user profile and repos in parallel
    const [user, repos] = await Promise.all([
      fetchJson(`https://api.github.com/users/${debouncedQuery}`, {
        statusErrors: { 404: `User not found: ${debouncedQuery}` },
      }),
      fetchJson(`https://api.github.com/users/${debouncedQuery}/repos?sort=updated&per_page=3`),
    ]);

    return { user, repos };
  }, [debouncedQuery]);

  const { user, repos = [] } = data || {};

  return (
    <div className="flex flex-col h-full relative group">
      <WidgetSearchBar
        value={inputValue}
        onChange={onInputChange}
        onSubmit={submitSearch}
        placeholder="Search Github user..."
        loading={loading}
        onRefresh={refetch}
      />

      <WidgetState
        loading={loading}
        error={error}
        hasData={!!data}
        skeleton={
          <div className="animate-pulse space-y-3 mt-2">
            <SkeletonBlock className="h-12 w-full mb-4" />
            {[1, 2].map((i) => (
              <SkeletonBlock key={i} className="h-10 w-full" />
            ))}
          </div>
        }
      >
        <div className="flex-1 overflow-y-auto pr-1 mt-2 custom-scrollbar">
          {/* User Profile Section */}
          {user && (
            <div className="flex items-center gap-3 mb-3 p-2 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
              <img src={user?.avatar_url} alt="avatar" className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{user?.name || user?.login}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">@{user?.login}</p>
              </div>
              <a 
                href={user?.html_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className={`${ACCENT_ICON_BUTTON_CLASS} p-1`}
                title="View on GitHub"
              >
                <ExternalLink size={16} />
              </a>
            </div>
          )}

          {/* Repositories */}
          {repos.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400 text-center py-2">No repositories found.</div>
          ) : (
            <ul className="space-y-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              {repos.map((repo) => (
                <li key={repo?.id} className="group/repo flex justify-between items-center bg-slate-50 dark:bg-slate-800 p-2 rounded-md border border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 transition-colors">
                  <a 
                    href={repo?.html_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 overflow-hidden flex-1 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors"
                  >
                    <span className="truncate" title={repo?.name}>{repo?.name}</span>
                  </a>
                  <span className="text-amber-500 font-bold bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400 px-2 py-0.5 rounded-full whitespace-nowrap text-xs ml-2">
                    ⭐ {repo?.stargazers_count > 1000 ? (repo?.stargazers_count / 1000).toFixed(1) + 'k' : repo?.stargazers_count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </WidgetState>
    </div>
  );
}
