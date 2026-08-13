import { useState, useCallback, useEffect } from "react";
import { INITIAL_INSTANCES, INITIAL_LAYOUTS, createWidgetInstance } from "../constants/widgets";
import { readVersioned, removeItem, writeVersioned } from "../utils/storage";
import { colsForBreakpoint, findShortestColumn, mapLayouts } from "../utils/layout";

const STORAGE_KEY_WIDGETS = "dashboard_widgets";
const STORAGE_KEY_LAYOUTS = "dashboard_layouts";
const CURRENT_SCHEMA_VERSION = 3; // Bump this to invalidate old saved layouts

export function useDashboard() {
  // Initialize state from localStorage or fallback to defaults
  const [widgets, setWidgets] = useState(() =>
    readVersioned(STORAGE_KEY_WIDGETS, CURRENT_SCHEMA_VERSION, INITIAL_INSTANCES)
  );

  const [layouts, setLayouts] = useState(() =>
    readVersioned(STORAGE_KEY_LAYOUTS, CURRENT_SCHEMA_VERSION, INITIAL_LAYOUTS)
  );

  // Persist to localStorage whenever state changes
  useEffect(() => {
    writeVersioned(STORAGE_KEY_WIDGETS, CURRENT_SCHEMA_VERSION, widgets);
  }, [widgets]);

  useEffect(() => {
    writeVersioned(STORAGE_KEY_LAYOUTS, CURRENT_SCHEMA_VERSION, layouts);
  }, [layouts]);

  const handleAddWidget = useCallback((widgetType) => {
    const instance = createWidgetInstance(widgetType);

    setWidgets((prev) => [...prev, instance]);
    setLayouts((prev) =>
      mapLayouts(prev, (layout, breakpoint) => {
        const { col, height } = findShortestColumn(layout, colsForBreakpoint(breakpoint));

        return [
          ...layout,
          {
            i: instance.instanceId,
            x: col,
            y: height, // Place exactly at the bottom of the shortest column
            w: instance.defaultSize.w,
            h: instance.defaultSize.h,
          },
        ];
      })
    );
  }, []);

  const handleRemove = useCallback((instanceId) => {
    setWidgets((prev) => prev.filter((w) => w.instanceId !== instanceId));
    setLayouts((prev) => mapLayouts(prev, (layout) => layout.filter((l) => l.i !== instanceId)));
  }, []);

  const handleLayoutChange = useCallback((currentLayout, allLayouts) => {
    setLayouts(allLayouts);
  }, []);

  const resetLayout = useCallback(() => {
    setWidgets(INITIAL_INSTANCES);
    setLayouts(INITIAL_LAYOUTS);
    removeItem(STORAGE_KEY_WIDGETS);
    removeItem(STORAGE_KEY_LAYOUTS);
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
