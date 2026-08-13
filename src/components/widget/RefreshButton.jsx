import { RefreshCw } from "lucide-react";
import { ACCENT_ICON_BUTTON_CLASS } from "../../constants/styles";

export default function RefreshButton({ onRefresh, loading, size = 14, className = "p-1" }) {
  return (
    <button
      onClick={onRefresh}
      className={`${ACCENT_ICON_BUTTON_CLASS} ${className}`}
      title="Refresh"
    >
      <RefreshCw size={size} className={loading ? "animate-spin" : ""} />
    </button>
  );
}
