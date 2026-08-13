import { Search } from "lucide-react";
import RefreshButton from "./RefreshButton";
import { WIDGET_INPUT_CLASS } from "../../constants/styles";

/** Search input with a leading icon plus a refresh button, shared by API widgets. */
export default function WidgetSearchBar({
  value,
  onChange,
  onSubmit,
  placeholder,
  loading,
  onRefresh,
  uppercase = false,
}) {
  return (
    <div className="relative mb-2 flex items-center gap-2">
      <div className="relative flex-1">
        <Search
          size={14}
          className="absolute left-2 top-1/2 -translate-y-1/2 text-orange-600 dark:text-orange-500"
        />
        <form onSubmit={onSubmit}>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`${WIDGET_INPUT_CLASS} pl-7 pr-2 ${uppercase ? "uppercase" : ""}`}
          />
        </form>
      </div>
      <RefreshButton onRefresh={onRefresh} loading={loading} />
    </div>
  );
}
