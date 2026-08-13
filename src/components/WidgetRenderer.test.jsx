import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import WidgetRenderer from "./WidgetRenderer";

vi.mock("../widgets/WeatherWidget", () => ({
  default: ({ widget }) => <div>weather:{widget.instanceId}</div>,
}));
vi.mock("../widgets/GithubWidget", () => ({ default: () => <div>github</div> }));
vi.mock("../widgets/TasksWidget", () => ({ default: () => <div>tasks</div> }));
vi.mock("../widgets/CryptoWidget", () => ({ default: () => <div>crypto</div> }));
vi.mock("../widgets/NewsWidget", () => ({ default: () => <div>news</div> }));

describe("WidgetRenderer", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it.each(["github", "tasks", "crypto", "news"])("renders the %s widget", (type) => {
    render(<WidgetRenderer widget={{ instanceId: `${type}-1`, type }} />);
    expect(screen.getByText(type)).toBeInTheDocument();
  });

  it("passes the widget instance through to the mapped component", () => {
    render(<WidgetRenderer widget={{ instanceId: "weather-42", type: "weather" }} />);
    expect(screen.getByText("weather:weather-42")).toBeInTheDocument();
  });

  it("renders a message for an unknown widget type", () => {
    render(<WidgetRenderer widget={{ instanceId: "x-1", type: "sudoku" }} />);
    expect(screen.getByText("Unknown widget type: sudoku")).toBeInTheDocument();
  });
});
