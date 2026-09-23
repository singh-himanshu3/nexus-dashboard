import { useState, useCallback, useEffect } from "react";
import { INITIAL_INSTANCES, INITIAL_LAYOUTS, createWidgetInstance } from "../constants/widgets";
import { readJson, writeJson, removeStorage } from "../utils/storage";

const STORAGE_KEY_WIDGETS = "dashboard_widgets";
const STORAGE_KEY_LAYOUTS = "dashboard_layouts";
const CURRENT_SCHEMA_VERSION = 3; // Bump this to invalidate old saved layouts

const isVersionedWidgets = (value) =>
  value?.version === CURRENT_SCHEMA_VERSION && Array.isArray(value.data);

const isVersionedLayouts = (value) =>
  value?.version === CURRENT_SCHEMA_VERSION &&
  value.data &&
  typeof value.data === "object" &&
  Object.values(value.data).every(Array.isArray);

const PERSIST_ERROR = "Dashboard changes could not be saved to this browser";

function placeWidget(layouts, instance) {
  const updated = {};
  const cols = { lg: 3, md: 3, sm: 2, xs: 1, xxs: 1 };

  for (const [bp, lay] of Object.entries(layouts)) {
    const bpCols = cols[bp] || 3;

    // Calculate the height of each column
    const colHeights = new Array(bpCols).fill(0);
    lay.forEach((item) => {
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
}

function defaultLayoutsFor(widgets) {
  return {
    lg: widgets.map((widget, idx) => ({
      i: widget.instanceId,
      x: idx % 3,
      y: Infinity,
      w: widget.defaultSize.w,
      h: widget.defaultSize.h,
    })),
  };
}

// Layout entries are keyed by widget instance ID. An entry with no widget (or a
// widget with no entry) makes the grid auto-place everything at 1x1, so the two
// are reconciled before use instead of trusting them independently.
function reconcileLayouts(layouts, widgets) {
  const knownIds = new Set(widgets.map((w) => w.instanceId));
  let reconciled = {};
  for (const [bp, lay] of Object.entries(layouts)) {
    reconciled[bp] = lay.filter((l) => knownIds.has(l.i));
  }

  if (Object.keys(reconciled).length === 0) return defaultLayoutsFor(widgets);

  const placedIds = new Set(Object.values(reconciled).flat().map((l) => l.i));
  for (const widget of widgets) {
    if (!placedIds.has(widget.instanceId)) {
      reconciled = placeWidget(reconciled, widget);
    }
  }
  return reconciled;
}

function loadPersisted() {
  const savedWidgets = readJson(STORAGE_KEY_WIDGETS, null, isVersionedWidgets);
  const savedLayouts = readJson(STORAGE_KEY_LAYOUTS, null, isVersionedLayouts);

  if (!savedWidgets) {
    // The saved layouts describe widgets that no longer exist, so they are
    // discarded together rather than being applied to the fresh defaults.
    if (savedLayouts) removeStorage(STORAGE_KEY_LAYOUTS);
    return { widgets: INITIAL_INSTANCES, layouts: INITIAL_LAYOUTS };
  }

  const widgets = savedWidgets.data;
  return {
    widgets,
    layouts: savedLayouts ? reconcileLayouts(savedLayouts.data, widgets) : defaultLayoutsFor(widgets),
  };
}

export function useDashboard() {
  // A failed write leaves the in-memory dashboard usable, so it is reported to
  // the UI rather than thrown out of a write site (which would unmount the app).
  const [persistError, setPersistError] = useState(null);

  // Initialize state from localStorage or fallback to defaults
  const [widgets, setWidgets] = useState(() => loadPersisted().widgets);
  const [layouts, setLayouts] = useState(() => loadPersisted().layouts);

  const persist = useCallback((nextWidgets, nextLayouts) => {
    const widgetsOk = writeJson(STORAGE_KEY_WIDGETS, { version: CURRENT_SCHEMA_VERSION, data: nextWidgets });
    const layoutsOk = writeJson(STORAGE_KEY_LAYOUTS, { version: CURRENT_SCHEMA_VERSION, data: nextLayouts });
    setPersistError(widgetsOk && layoutsOk ? null : PERSIST_ERROR);
  }, []);

  // Seed storage on first mount so the randomly generated default instance IDs
  // (and therefore each widget's own saved state) survive a reload.
  useEffect(() => {
    // Failures here are only logged (by writeJson): the banner is driven by the
    // user-initiated writes below, where the feedback is actionable.
    writeJson(STORAGE_KEY_WIDGETS, { version: CURRENT_SCHEMA_VERSION, data: widgets });
    writeJson(STORAGE_KEY_LAYOUTS, { version: CURRENT_SCHEMA_VERSION, data: layouts });
    // Runs once: later writes happen at the mutation sites below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddWidget = useCallback((widgetType) => {
    const instance = createWidgetInstance(widgetType);

    const nextWidgets = [...widgets, instance];
    const nextLayouts = placeWidget(layouts, instance);

    setWidgets(nextWidgets);
    setLayouts(nextLayouts);
    persist(nextWidgets, nextLayouts);
  }, [widgets, layouts, persist]);

  const handleRemove = useCallback((instanceId) => {
    const nextWidgets = widgets.filter((w) => w.instanceId !== instanceId);
    const nextLayouts = {};
    for (const [bp, lay] of Object.entries(layouts)) {
      nextLayouts[bp] = lay.filter((l) => l.i !== instanceId);
    }

    setWidgets(nextWidgets);
    setLayouts(nextLayouts);
    persist(nextWidgets, nextLayouts);
  }, [widgets, layouts, persist]);

  const handleLayoutChange = useCallback((currentLayout, allLayouts) => {
    setLayouts(allLayouts);
    persist(widgets, allLayouts);
  }, [widgets, persist]);

  const resetLayout = useCallback(() => {
    setWidgets(INITIAL_INSTANCES);
    setLayouts(INITIAL_LAYOUTS);
    removeStorage(STORAGE_KEY_WIDGETS);
    removeStorage(STORAGE_KEY_LAYOUTS);
    persist(INITIAL_INSTANCES, INITIAL_LAYOUTS);
  }, [persist]);

  return {
    widgets,
    layouts,
    handleAddWidget,
    handleRemove,
    handleLayoutChange,
    resetLayout,
    persistError,
  };
}
