import { describe, it, expect } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { DashboardProvider, useDashboardContext } from "./DashboardContext";
import { WIDGET_TYPES } from "../constants/widgets";

const renderDashboardContext = () =>
  renderHook(() => useDashboardContext(), {
    wrapper: ({ children }) => <DashboardProvider>{children}</DashboardProvider>,
  });

describe("DashboardProvider", () => {
  it("exposes the dashboard state and actions", () => {
    const { result } = renderDashboardContext();

    expect(result.current.widgets.length).toBeGreaterThan(0);
    expect(result.current.layouts.lg).toBeDefined();
    for (const action of ["handleAddWidget", "handleRemove", "handleLayoutChange", "resetLayout"]) {
      expect(typeof result.current[action]).toBe("function");
    }
  });

  it("shares a single dashboard state between consumers", () => {
    const { result } = renderHook(
      () => ({ a: useDashboardContext(), b: useDashboardContext() }),
      { wrapper: ({ children }) => <DashboardProvider>{children}</DashboardProvider> }
    );

    act(() => result.current.a.handleAddWidget(WIDGET_TYPES[0]));

    expect(result.current.b.widgets).toEqual(result.current.a.widgets);
  });
});

describe("useDashboardContext", () => {
  it("throws when used outside of a DashboardProvider", () => {
    expect(() => renderHook(() => useDashboardContext())).toThrowError(
      /must be used within a DashboardProvider/
    );
  });
});
