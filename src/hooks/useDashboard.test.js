import { describe, it, expect, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useDashboard } from "./useDashboard";
import { INITIAL_INSTANCES, WIDGET_TYPES } from "../constants/widgets";

const STORAGE_KEY_WIDGETS = "dashboard_widgets";
const STORAGE_KEY_LAYOUTS = "dashboard_layouts";
const SCHEMA_VERSION = 3;

const save = (key, value, version = SCHEMA_VERSION) =>
  localStorage.setItem(key, JSON.stringify({ version, data: value }));

const read = (key) => JSON.parse(localStorage.getItem(key));

describe("useDashboard initialization", () => {
  it("falls back to the default widgets and layouts when nothing is stored", () => {
    const { result } = renderHook(() => useDashboard());

    expect(result.current.widgets).toEqual(INITIAL_INSTANCES);
    expect(result.current.layouts.lg).toHaveLength(INITIAL_INSTANCES.length);
  });

  it("restores widgets and layouts saved under the current schema version", () => {
    const widgets = [{ instanceId: "tasks-abc", type: "tasks", title: "Task Master", defaultSize: { w: 1, h: 2 } }];
    const layouts = { lg: [{ i: "tasks-abc", x: 0, y: 0, w: 1, h: 2 }] };
    save(STORAGE_KEY_WIDGETS, widgets);
    save(STORAGE_KEY_LAYOUTS, layouts);

    const { result } = renderHook(() => useDashboard());

    expect(result.current.widgets).toEqual(widgets);
    expect(result.current.layouts).toEqual(layouts);
  });

  it("ignores state saved under an older schema version", () => {
    save(STORAGE_KEY_WIDGETS, [{ instanceId: "stale" }], SCHEMA_VERSION - 1);
    save(STORAGE_KEY_LAYOUTS, { lg: [{ i: "stale", x: 0, y: 0, w: 1, h: 1 }] }, SCHEMA_VERSION - 1);

    const { result } = renderHook(() => useDashboard());

    expect(result.current.widgets).toEqual(INITIAL_INSTANCES);
    expect(result.current.layouts.lg.map((l) => l.i)).not.toContain("stale");
  });

  it("recovers from corrupted localStorage entries", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem(STORAGE_KEY_WIDGETS, "not-json");
    localStorage.setItem(STORAGE_KEY_LAYOUTS, "not-json");

    const { result } = renderHook(() => useDashboard());

    expect(result.current.widgets).toEqual(INITIAL_INSTANCES);
    expect(consoleError).toHaveBeenCalledTimes(2);
  });
});

describe("useDashboard persistence", () => {
  it("writes versioned widgets and layouts on mount", () => {
    renderHook(() => useDashboard());

    expect(read(STORAGE_KEY_WIDGETS).version).toBe(SCHEMA_VERSION);
    expect(read(STORAGE_KEY_LAYOUTS).version).toBe(SCHEMA_VERSION);
  });

  it("persists layout changes reported by the grid", () => {
    const { result } = renderHook(() => useDashboard());
    const layouts = { lg: [{ i: "weather-1", x: 2, y: 4, w: 1, h: 2 }] };

    act(() => result.current.handleLayoutChange(layouts.lg, layouts));

    expect(result.current.layouts).toEqual(layouts);
    expect(read(STORAGE_KEY_LAYOUTS).data).toEqual(layouts);
  });
});

describe("useDashboard handleAddWidget", () => {
  const weather = WIDGET_TYPES.find((wt) => wt.type === "weather");

  it("appends the new instance to the widget list", () => {
    const { result } = renderHook(() => useDashboard());

    act(() => result.current.handleAddWidget(weather));

    expect(result.current.widgets).toHaveLength(INITIAL_INSTANCES.length + 1);
    const added = result.current.widgets.at(-1);
    expect(added.type).toBe("weather");
    expect(added.instanceId).toMatch(/^weather-/);
  });

  it("places the widget at the bottom of the shortest column", () => {
    const { result } = renderHook(() => useDashboard());
    act(() =>
      result.current.handleLayoutChange([], {
        lg: [
          { i: "a", x: 0, y: 0, w: 1, h: 4 },
          { i: "b", x: 1, y: 0, w: 1, h: 1 },
          { i: "c", x: 2, y: 0, w: 1, h: 3 },
        ],
      })
    );

    act(() => result.current.handleAddWidget(weather));

    const placed = result.current.layouts.lg.at(-1);
    expect(placed.x).toBe(1);
    expect(placed.y).toBe(1);
    expect(placed.w).toBe(weather.defaultSize.w);
    expect(placed.h).toBe(weather.defaultSize.h);
  });

  it("uses the per-breakpoint column count when picking a column", () => {
    const { result } = renderHook(() => useDashboard());
    act(() =>
      result.current.handleLayoutChange([], {
        sm: [
          { i: "a", x: 0, y: 0, w: 1, h: 1 },
          { i: "b", x: 1, y: 0, w: 1, h: 5 },
        ],
        xs: [{ i: "a", x: 0, y: 0, w: 1, h: 2 }],
      })
    );

    act(() => result.current.handleAddWidget(weather));

    expect(result.current.layouts.sm.at(-1)).toMatchObject({ x: 0, y: 1 });
    expect(result.current.layouts.xs.at(-1)).toMatchObject({ x: 0, y: 2 });
  });

  it("stacks widgets in the same column when a breakpoint has a single column", () => {
    const { result } = renderHook(() => useDashboard());
    act(() => result.current.handleLayoutChange([], { xxs: [] }));

    act(() => result.current.handleAddWidget(weather));
    act(() => result.current.handleAddWidget(weather));

    const [first, second] = result.current.layouts.xxs;
    expect(first).toMatchObject({ x: 0, y: 0 });
    expect(second).toMatchObject({ x: 0, y: first.h });
  });

  it("ignores layout items positioned outside the breakpoint's columns", () => {
    const { result } = renderHook(() => useDashboard());
    act(() => result.current.handleLayoutChange([], { xs: [{ i: "wide", x: 2, y: 0, w: 1, h: 9 }] }));

    act(() => result.current.handleAddWidget(weather));

    expect(result.current.layouts.xs.at(-1)).toMatchObject({ x: 0, y: 0 });
  });

  it("gives the layout item the same id as the widget instance", () => {
    const { result } = renderHook(() => useDashboard());

    act(() => result.current.handleAddWidget(weather));

    expect(result.current.layouts.lg.at(-1).i).toBe(result.current.widgets.at(-1).instanceId);
  });
});

describe("useDashboard handleRemove", () => {
  it("removes the widget and its layout item across every breakpoint", () => {
    const { result } = renderHook(() => useDashboard());
    const target = result.current.widgets[0].instanceId;
    act(() =>
      result.current.handleLayoutChange([], {
        lg: [{ i: target, x: 0, y: 0, w: 1, h: 1 }],
        sm: [{ i: target, x: 0, y: 0, w: 1, h: 1 }, { i: "other", x: 1, y: 0, w: 1, h: 1 }],
      })
    );

    act(() => result.current.handleRemove(target));

    expect(result.current.widgets.map((w) => w.instanceId)).not.toContain(target);
    expect(result.current.layouts.lg).toEqual([]);
    expect(result.current.layouts.sm.map((l) => l.i)).toEqual(["other"]);
  });

  it("is a no-op for an unknown instance id", () => {
    const { result } = renderHook(() => useDashboard());
    const before = result.current.widgets;

    act(() => result.current.handleRemove("does-not-exist"));

    expect(result.current.widgets).toEqual(before);
  });
});

describe("useDashboard resetLayout", () => {
  it("restores the defaults and clears the stored state", () => {
    const { result } = renderHook(() => useDashboard());
    act(() => result.current.handleRemove(result.current.widgets[0].instanceId));

    act(() => result.current.resetLayout());

    expect(result.current.widgets).toEqual(INITIAL_INSTANCES);
    expect(result.current.layouts.lg).toHaveLength(INITIAL_INSTANCES.length);
  });
});
