import { describe, it, expect } from "vitest";
import {
  WIDGET_TYPES,
  INITIAL_INSTANCES,
  INITIAL_LAYOUTS,
  createWidgetInstance,
} from "./widgets";

describe("WIDGET_TYPES", () => {
  it("declares a unique type, title, icon and default size for every widget", () => {
    const types = WIDGET_TYPES.map((wt) => wt.type);
    expect(new Set(types).size).toBe(WIDGET_TYPES.length);

    for (const wt of WIDGET_TYPES) {
      expect(typeof wt.title).toBe("string");
      expect(wt.title.length).toBeGreaterThan(0);
      expect(wt.icon).toBeTruthy();
      expect(wt.defaultSize.w).toBeGreaterThan(0);
      expect(wt.defaultSize.h).toBeGreaterThan(0);
    }
  });
});

describe("createWidgetInstance", () => {
  it("copies type, title and default size from the widget type", () => {
    const instance = createWidgetInstance(WIDGET_TYPES[0]);

    expect(instance.type).toBe(WIDGET_TYPES[0].type);
    expect(instance.title).toBe(WIDGET_TYPES[0].title);
    expect(instance.defaultSize).toEqual(WIDGET_TYPES[0].defaultSize);
  });

  it("prefixes the instance id with the widget type", () => {
    const instance = createWidgetInstance({ type: "weather", title: "Weather", defaultSize: { w: 1, h: 2 } });
    expect(instance.instanceId).toMatch(/^weather-[a-z0-9]+$/);
  });

  it("generates a distinct id per call", () => {
    const ids = Array.from({ length: 50 }, () => createWidgetInstance(WIDGET_TYPES[0]).instanceId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("does not share the icon element on the instance", () => {
    expect(createWidgetInstance(WIDGET_TYPES[0])).not.toHaveProperty("icon");
  });
});

describe("INITIAL_INSTANCES / INITIAL_LAYOUTS", () => {
  it("creates one instance per widget type", () => {
    expect(INITIAL_INSTANCES).toHaveLength(WIDGET_TYPES.length);
    expect(INITIAL_INSTANCES.map((i) => i.type)).toEqual(WIDGET_TYPES.map((w) => w.type));
  });

  it("lays out the default instances across three columns", () => {
    expect(INITIAL_LAYOUTS.lg).toHaveLength(INITIAL_INSTANCES.length);

    INITIAL_LAYOUTS.lg.forEach((item, idx) => {
      expect(item.i).toBe(INITIAL_INSTANCES[idx].instanceId);
      expect(item.x).toBe(idx % 3);
      expect(item.y).toBe(Infinity);
      expect(item.w).toBe(INITIAL_INSTANCES[idx].defaultSize.w);
      expect(item.h).toBe(INITIAL_INSTANCES[idx].defaultSize.h);
    });
  });
});
