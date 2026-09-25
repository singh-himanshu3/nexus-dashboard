import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";
import { WIDGET_TYPES } from "./constants/widgets";

vi.mock("./pages/MainPage", async () => {
  const { useDashboardContext } = await import("./context/DashboardContext");
  const { useTheme } = await import("./context/ThemeContext");
  const MainPageStub = () => {
    const { widgets } = useDashboardContext();
    const { isDark } = useTheme();
    return <div>{`widgets:${widgets.length} dark:${isDark}`}</div>;
  };
  return { default: MainPageStub };
});

describe("App", () => {
  it("renders the dashboard page inside the theme and dashboard providers", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: false }));

    render(<App />);

    expect(screen.getByText(`widgets:${WIDGET_TYPES.length} dark:false`)).toBeInTheDocument();
  });
});
