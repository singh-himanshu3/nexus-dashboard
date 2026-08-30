import { useState, useRef, useEffect } from "react";
import { WIDGET_TYPES } from "../constants/widgets";
import { useDashboardContext } from "../hooks/useDashboardContext";

export default function AddWidgetMenu() {
  const { handleAddWidget } = useDashboardContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const onAddWidget = (wt) => {
    handleAddWidget(wt);
    setMenuOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        id="add-widget-btn"
        className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-600 hover:shadow focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950 active:scale-95"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span className="text-lg leading-none">+</span>
        Add Widget
      </button>

      {/* Dropdown Menu */}
      {menuOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700 py-2 z-30 animate-in fade-in slide-in-from-top-2 duration-150">
          <p className="px-4 py-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Choose a widget
          </p>
          {WIDGET_TYPES.map((wt) => (
            <button
              key={wt.type}
              onClick={() => onAddWidget(wt)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-left"
            >
              <span className="flex items-center justify-center text-slate-500 dark:text-slate-400">{wt.icon}</span>
              {wt.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
