import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import MainPage from "./MainPage";
import { DashboardProvider } from "../context/DashboardContext";
import { ThemeProvider } from "../context/ThemeContext";
import { WIDGET_TYPES } from "../constants/widgets";

vi.mock("react-grid-layout", () => ({
  useContainerWidth: () => ({ width: 1200, containerRef: { current: null }, mounted: true }),
  ResponsiveGridLayout: ({ children }) => <div data-testid="grid">{children}</div>,
}));

vi.mock("../components/WidgetRenderer", () => ({
  default: ({ widget }) => <div>rendered:{widget.type}</div>,
}));

const renderMainPage = () =>
  render(
    <ThemeProvider>
      <DashboardProvider>
        <MainPage />
      </DashboardProvider>
    </ThemeProvider>
  );

describe("MainPage", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: false }));
    document.documentElement.classList.remove("dark");
  });

  it("renders the header and one card per default widget", () => {
    renderMainPage();

    expect(screen.getByRole("heading", { name: "Nexus" })).toBeInTheDocument();
    expect(screen.getAllByTitle("Remove widget")).toHaveLength(WIDGET_TYPES.length);
    for (const wt of WIDGET_TYPES) {
      expect(screen.getByText(`rendered:${wt.type}`)).toBeInTheDocument();
    }
  });

  it("removes a widget when its remove button is clicked", () => {
    renderMainPage();

    fireEvent.click(screen.getAllByTitle("Remove widget")[0]);

    expect(screen.getAllByTitle("Remove widget")).toHaveLength(WIDGET_TYPES.length - 1);
  });

  it("restores the default widgets when the layout is reset", () => {
    renderMainPage();
    fireEvent.click(screen.getAllByTitle("Remove widget")[0]);

    fireEvent.click(screen.getByRole("button", { name: "Reset Layout" }));

    expect(screen.getAllByTitle("Remove widget")).toHaveLength(WIDGET_TYPES.length);
  });

  it("toggles the theme from the header", () => {
    renderMainPage();

    fireEvent.click(screen.getByTitle("Toggle Dark Mode"));

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("dashboard_theme")).toBe("dark");
  });

  it("adds a widget through the placeholder tile, which proxies the Add Widget menu", () => {
    renderMainPage();

    fireEvent.click(screen.getByRole("button", { name: /^Add Widget$/ }));
    fireEvent.click(screen.getByRole("button", { name: WIDGET_TYPES[0].title }));

    expect(screen.getAllByTitle("Remove widget")).toHaveLength(WIDGET_TYPES.length + 1);
  });
});
