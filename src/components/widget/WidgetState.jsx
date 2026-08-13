import { SKELETON_BLOCK_CLASS } from "../../constants/styles";

export function SkeletonBlock({ className = "" }) {
  return <div className={`${SKELETON_BLOCK_CLASS} ${className}`} />;
}

/**
 * Renders the shared loading / error states of a data widget and falls through
 * to `children` once data is available.
 */
export default function WidgetState({ loading, error, hasData, skeleton, children }) {
  if (loading && !hasData) return skeleton;
  if (error) return <div className="text-sm text-red-500 dark:text-red-400 mt-2">{error}</div>;
  return children;
}
