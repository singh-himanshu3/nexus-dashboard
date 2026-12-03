import { useState, useCallback, useEffect } from "react";
import { INITIAL_INSTANCES, INITIAL_LAYOUTS, createWidgetInstance } from "../constants/widgets";

const STORAGE_KEY_WIDGETS = "dashboard_widgets";
const STORAGE_KEY_LAYOUTS = "dashboard_layouts";
const CURRENT_SCHEMA_VERSION = 3; // Bump this to invalidate old saved layouts

const isWidgetInstance = (w) =>
  w && typeof w === "object" && typeof w.instanceId === "string" && typeof w.type === "string";

function loadPersisted(key, validate, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.version === CURRENT_SCHEMA_VERSION && validate(parsed.data)) return parsed.data;
    }
  } catch (e) {
    console.error(`Failed to parse ${key} from localStorage`, e);
  }
  return fallback;
}

export function useDashboard() {
  // Initialize state from localStorage or fallback to defaults
  const [widgets, setWidgets] = useState(() =>
    loadPersisted(
      STORAGE_KEY_WIDGETS,
      (data) => Array.isArray(data) && data.every(isWidgetInstance),
      INITIAL_INSTANCES
    )
  );

  const [layouts, setLayouts] = useState(() =>
    loadPersisted(
      STORAGE_KEY_LAYOUTS,
      (data) =>
        data !== null &&
        typeof data === "object" &&
        !Array.isArray(data) &&
        Object.values(data).every((lay) => Array.isArray(lay)),
      INITIAL_LAYOUTS
    )
  );

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_WIDGETS, JSON.stringify({ version: CURRENT_SCHEMA_VERSION, data: widgets }));
  }, [widgets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LAYOUTS, JSON.stringify({ version: CURRENT_SCHEMA_VERSION, data: layouts }));
  }, [layouts]);

  const handleAddWidget = useCallback((widgetType) => {
    const instance = createWidgetInstance(widgetType);

    setWidgets((prev) => [...prev, instance]);
    setLayouts((prev) => {
      const updated = {};
      const cols = { lg: 3, md: 3, sm: 2, xs: 1, xxs: 1 };
      
      for (const [bp, lay] of Object.entries(prev)) {
        const bpCols = cols[bp] || 3;
        
        // Calculate the height of each column
        const colHeights = new Array(bpCols).fill(0);
        lay.forEach(item => {
           if (item.x < bpCols) {
             colHeights[item.x] = Math.max(colHeights[item.x], item.y + item.h);
           }
        });
        
        // Find the column with the minimum height
        let minCol = 0;
        let minHeight = colHeights[0];
        for (let i = 1; i < bpCols; i++) {
           if (colHeights[i] < minHeight) {
              minHeight = colHeights[i];
              minCol = i;
           }
        }
        
        updated[bp] = [
          ...lay,
          {
            i: instance.instanceId,
            x: minCol,
            y: minHeight, // Place exactly at the bottom of the shortest column
            w: instance.defaultSize.w,
            h: instance.defaultSize.h,
          },
        ];
      }
      return updated;
    });
  }, []);

  const handleRemove = useCallback((instanceId) => {
    setWidgets((prev) => prev.filter((w) => w.instanceId !== instanceId));
    setLayouts((prev) => {
      const updated = {};
      for (const [bp, lay] of Object.entries(prev)) {
        updated[bp] = lay.filter((l) => l.i !== instanceId);
      }
      return updated;
    });
  }, []);

  const handleLayoutChange = useCallback((currentLayout, allLayouts) => {
    setLayouts(allLayouts);
  }, []);

  const resetLayout = useCallback(() => {
    setWidgets(INITIAL_INSTANCES);
    setLayouts(INITIAL_LAYOUTS);
    localStorage.removeItem(STORAGE_KEY_WIDGETS);
    localStorage.removeItem(STORAGE_KEY_LAYOUTS);
  }, []);

  return {
    widgets,
    layouts,
    handleAddWidget,
    handleRemove,
    handleLayoutChange,
    resetLayout,
  };
}
