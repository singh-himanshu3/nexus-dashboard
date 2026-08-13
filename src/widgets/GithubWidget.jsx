import { useState, useEffect } from "react";
import { useApi } from "../hooks/useApi";
import { useDebounce } from "../hooks/useDebounce";
import { RefreshCw, Search, ExternalLink } from "lucide-react";
import { readStorage, writeStorage } from "../utils/storage";
import { fetchJson } from "../utils/http";

export default function GithubWidget({ widget }) {
  const [username, setUsername] = useState(() => {
    return readStorage(`github-${widget?.instanceId}`) || "facebook";
  });
  const [usernameInput, setUsernameInput] = useState(username);

  useEffect(() => {
    if (widget?.instanceId) {
      writeStorage(`github-${widget.instanceId}`, username);
    }
  }, [username, widget?.instanceId]);

  const debouncedUsername = useDebounce(username, 600);

  const { data, loading, error, refetch } = useApi(async ({ signal }) => {
    if (!debouncedUsername.trim()) throw new Error("Enter a GitHub username");

    const name = encodeURIComponent(debouncedUsername.trim());
    const statusMessages = {
      404: `User not found: ${debouncedUsername}`,
      403: "GitHub API rate limit reached \u2014 try again later",
      429: "GitHub API rate limit reached \u2014 try again later",
    };

    // Fetch user profile and repos in parallel. allSettled keeps a repo-list
    // failure from hiding a successful profile fetch (and vice versa), and
    // makes sure neither rejection is dropped unreported.
    const [userResult, reposResult] = await Promise.allSettled([
      fetchJson(`https://api.github.com/users/${name}`, { signal, label: "Profile lookup", statusMessages }),
      fetchJson(`https://api.github.com/users/${name}/repos?sort=updated&per_page=3`, { signal, label: "Repo lookup", statusMessages }),
    ]);

    if (userResult.status === "rejected") throw userResult.reason;

    if (reposResult.status === "rejected") {
      console.error("GithubWidget: repo lookup failed", reposResult.reason);
    }

    const repos = reposResult.status === "fulfilled" && Array.isArray(reposResult.value)
      ? reposResult.value
      : [];

    return {
      user: userResult.value,
      repos,
      reposError: reposResult.status === "rejected" ? reposResult.reason.message : null,
    };
  }, [debouncedUsername]); 

  const handleSearch = (e) => {
    e.preventDefault();
    setUsername(usernameInput);
  };

  const { user, repos = [], reposError } = data || {};

  return (
    <div className="flex flex-col h-full relative group">
      {/* Header controls */}
      <div className="relative mb-2 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-orange-600 dark:text-orange-500" />
          <form onSubmit={handleSearch}>
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="Search Github user..."
              className="w-full text-sm pl-7 pr-2 py-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-none focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all placeholder-slate-400 dark:placeholder-slate-500"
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
          <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded w-full mb-4"></div>
          {[1, 2].map((i) => (
            <div key={i} className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
          ))}
        </div>
      ) : error ? (
        <div className="text-sm text-red-500 dark:text-red-400 mt-2">{error}</div>
      ) : (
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
                className="text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 transition-colors p-1"
                title="View on GitHub"
              >
                <ExternalLink size={16} />
              </a>
            </div>
          )}

          {/* Repositories */}
          {reposError ? (
            <div className="text-xs text-red-500 dark:text-red-400 text-center py-2">{reposError}</div>
          ) : repos.length === 0 ? (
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
      )}
    </div>
  );
}
