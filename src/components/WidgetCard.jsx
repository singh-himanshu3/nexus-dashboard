import { X, GripHorizontal } from "lucide-react";

export default function WidgetCard({ title, children, onRemove }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
      {/* Widget Header (Drag Handle area) */}
      <div className="drag-handle flex items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 px-4 py-2 cursor-grab active:cursor-grabbing group">
        <div className="flex items-center gap-2">
          <span className="text-orange-600 dark:text-orange-500 transition-colors">
            <GripHorizontal size={16} />
          </span>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none">
            {title}
          </h3>
        </div>

        {/* Remove Button */}
        <button
          className="text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 transition-colors focus:outline-none"
          onClick={(e) => {
            // Prevent drag from starting when closing
            e.stopPropagation();
            onRemove();
          }}
          title="Remove widget"
        >
          <X size={16} />
        </button>
      </div>

      {/* Widget Content */}
      <div className="flex-1 overflow-hidden p-4">
        {children}
      </div>
    </div>
  );
}