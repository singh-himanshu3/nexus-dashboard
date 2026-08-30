import { CloudSun, GitPullRequest, CheckSquare, Bitcoin, Newspaper } from "lucide-react";
import { GRID_COLS, buildLayout } from "../lib/layout";

export const WIDGET_TYPES = [
  {
    type: "weather",
    title: "Weather",
    icon: <CloudSun size={18} />,
    defaultSize: { w: 1, h: 2.5 },
  },
  {
    type: "github",
    title: "GitHub Pulse",
    icon: <GitPullRequest size={18} />,
    defaultSize: { w: 1, h: 3 },
  },
  {
    type: "tasks",
    title: "Task Master",
    icon: <CheckSquare size={18} />,
    defaultSize: { w: 1, h: 2 },
  },
  {
    type: "crypto",
    title: "Crypto Ticker",
    icon: <Bitcoin size={18} />,
    defaultSize: { w: 1, h: 2 },
  },
  {
    type: "news",
    title: "Tech News",
    icon: <Newspaper size={18} />,
    defaultSize: { w: 1, h: 4 },
  },
];

// ─── Helper: create a widget instance from a type ────────────────
export function createWidgetInstance(widgetType) {
  // Use a random ID to prevent collisions with localStorage instances across page reloads
  const uniqueId = Math.random().toString(36).substring(2, 9);
  const instanceId = `${widgetType.type}-${uniqueId}`;
  return {
    instanceId,
    type: widgetType.type,
    title: widgetType.title,
    defaultSize: widgetType.defaultSize,
  };
}

// localStorage key a widget stores its own state under (tasks, city, coin, …).
export function widgetStorageKey(widget) {
  return `${widget.type}-${widget.instanceId}`;
}

// ─── Initial widget instances ────────────────────────────────────
export const INITIAL_INSTANCES = WIDGET_TYPES.map((wt) => createWidgetInstance(wt));

export const INITIAL_LAYOUTS = {
  lg: buildLayout(INITIAL_INSTANCES, GRID_COLS.lg),
};
