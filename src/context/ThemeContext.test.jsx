import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, renderHook, screen } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeContext";

const mockPrefersDark = (matches) => {
  const matchMedia = vi.fn().mockReturnValue({ matches });
  vi.stubGlobal("matchMedia", matchMedia);
  return matchMedia;
};

const renderTheme = () =>
  renderHook(() => useTheme(), {
    wrapper: ({ children }) => <ThemeProvider>{children}</ThemeProvider>,
  });

describe("ThemeProvider", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
    mockPrefersDark(false);
  });

  it("uses the stored preference over the system preference", () => {
    localStorage.setItem("dashboard_theme", "dark");
    mockPrefersDark(false);

    const { result } = renderTheme();

    expect(result.current.isDark).toBe(true);
  });

  it("treats any other stored value as the light theme", () => {
    localStorage.setItem("dashboard_theme", "light");
    mockPrefersDark(true);

    const { result } = renderTheme();

    expect(result.current.isDark).toBe(false);
  });

  it("falls back to the system preference on first visit", () => {
    const matchMedia = mockPrefersDark(true);

    const { result } = renderTheme();

    expect(matchMedia).toHaveBeenCalledWith("(prefers-color-scheme: dark)");
    expect(result.current.isDark).toBe(true);
  });

  it("syncs the root class and localStorage with the active theme", () => {
    const { result } = renderTheme();

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("dashboard_theme")).toBe("light");

    act(() => result.current.toggleTheme());

    expect(result.current.isDark).toBe(true);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("dashboard_theme")).toBe("dark");

    act(() => result.current.toggleTheme());

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("dashboard_theme")).toBe("light");
  });

  it("renders its children", () => {
    render(
      <ThemeProvider>
        <span>child</span>
      </ThemeProvider>
    );

    expect(screen.getByText("child")).toBeInTheDocument();
  });
});

describe("useTheme", () => {
  it("throws when used outside of a ThemeProvider", () => {
    expect(() => renderHook(() => useTheme())).toThrowError(/Theme context/);
  });
});
