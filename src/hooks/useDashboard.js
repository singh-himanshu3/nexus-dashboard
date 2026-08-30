import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import {
  INITIAL_INSTANCES,
  INITIAL_LAYOUTS,
  createWidgetInstance,
  widgetStorageKey,
} from "../constants/widgets";
import { colsForBreakpoint, findPlacement } from "../lib/layout";
import { readJson, removeStorage, writeJson } from "../lib/storage";

const STORAGE_KEY_WIDGETS = "dashboard_widgets";
const STORAGE_KEY_LAYOUTS = "dashboard_layouts";
const CURRENT_SCHEMA_VERSION = 3; // Bump this to invalidate old saved layouts

function loadPersisted(key, fallback) {
  const parsed = readJson(key, null);
  if (parsed?.version === CURRENT_SCHEMA_VERSION && parsed.data) return parsed.data;
  return fallback;
}

export function useDashboard() {
  // Initialize state from localStorage or fallback to defaults
  const [widgets, setWidgets] = useState(() =>
    loadPersisted(STORAGE_KEY_WIDGETS, INITIAL_INSTANCES)
  );
  const [layouts, setLayouts] = useState(() =>
    loadPersisted(STORAGE_KEY_LAYOUTS, INITIAL_LAYOUTS)
  );

  // Persist to localStorage whenever state changes, but never on mount: the
  // grid reports real coordinates only after its first onLayoutChange, so an
  // eager write would store placeholder positions over good data.
  const hydrated = useRef(false);
  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    writeJson(STORAGE_KEY_WIDGETS, { version: CURRENT_SCHEMA_VERSION, data: widgets });
    writeJson(STORAGE_KEY_LAYOUTS, { version: CURRENT_SCHEMA_VERSION, data: layouts });
  }, [widgets, layouts]);

  const handleAddWidget = useCallback((widgetType) => {
    const instance = createWidgetInstance(widgetType);

    setWidgets((prev) => [...prev, instance]);
    setLayouts((prev) => {
      const updated = {};

      for (const [bp, lay] of Object.entries(prev)) {
        const bpCols = colsForBreakpoint(bp);
        const w = Math.min(instance.defaultSize.w, bpCols);
        const { x, y } = findPlacement(lay, bpCols, w);

        updated[bp] = [...lay, { i: instance.instanceId, x, y, w, h: instance.defaultSize.h }];
      }
      return updated;
    });
  }, []);

  const handleRemove = useCallback((instanceId) => {
    setWidgets((prev) => {
      const removed = prev.find((w) => w.instanceId === instanceId);
      // Drop the widget's own state too, otherwise its key lingers forever and
      // reappears if the same instanceId is ever recreated.
      if (removed) removeStorage(widgetStorageKey(removed));
      return prev.filter((w) => w.instanceId !== instanceId);
    });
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
    setWidgets((prev) => {
      prev.forEach((w) => removeStorage(widgetStorageKey(w)));
      INITIAL_INSTANCES.forEach((w) => removeStorage(widgetStorageKey(w)));
      return INITIAL_INSTANCES;
    });
    setLayouts(INITIAL_LAYOUTS);
    removeStorage(STORAGE_KEY_WIDGETS);
    removeStorage(STORAGE_KEY_LAYOUTS);
  }, []);

  return useMemo(
    () => ({
      widgets,
      layouts,
      handleAddWidget,
      handleRemove,
      handleLayoutChange,
      resetLayout,
    }),
    [widgets, layouts, handleAddWidget, handleRemove, handleLayoutChange, resetLayout]
  );
}
