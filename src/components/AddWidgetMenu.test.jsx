import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AddWidgetMenu from "./AddWidgetMenu";
import { WIDGET_TYPES } from "../constants/widgets";

const handleAddWidget = vi.fn();

vi.mock("../context/DashboardContext", () => ({
  useDashboardContext: () => ({ handleAddWidget }),
}));

const openMenu = () => fireEvent.click(screen.getByRole("button", { name: /add widget/i }));

describe("AddWidgetMenu", () => {
  it("keeps the menu closed initially", () => {
    render(<AddWidgetMenu />);
    expect(screen.queryByText("Choose a widget")).not.toBeInTheDocument();
  });

  it("lists every widget type when opened", () => {
    render(<AddWidgetMenu />);

    openMenu();

    expect(screen.getByText("Choose a widget")).toBeInTheDocument();
    for (const wt of WIDGET_TYPES) {
      expect(screen.getByRole("button", { name: wt.title })).toBeInTheDocument();
    }
  });

  it("toggles the menu closed on a second click", () => {
    render(<AddWidgetMenu />);

    openMenu();
    openMenu();

    expect(screen.queryByText("Choose a widget")).not.toBeInTheDocument();
  });

  it("adds the chosen widget and closes the menu", () => {
    render(<AddWidgetMenu />);
    openMenu();

    fireEvent.click(screen.getByRole("button", { name: WIDGET_TYPES[1].title }));

    expect(handleAddWidget).toHaveBeenCalledWith(WIDGET_TYPES[1]);
    expect(screen.queryByText("Choose a widget")).not.toBeInTheDocument();
  });

  it("closes the menu when clicking outside of it", () => {
    render(<AddWidgetMenu />);
    openMenu();

    fireEvent.mouseDown(document.body);

    expect(screen.queryByText("Choose a widget")).not.toBeInTheDocument();
  });

  it("stays open when clicking inside of it", () => {
    render(<AddWidgetMenu />);
    openMenu();

    fireEvent.mouseDown(screen.getByText("Choose a widget"));

    expect(screen.getByText("Choose a widget")).toBeInTheDocument();
  });
});
