import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import WidgetCard from "./WidgetCard";

describe("WidgetCard", () => {
  it("renders the title and its children", () => {
    render(
      <WidgetCard title="Weather" onRemove={() => {}}>
        <span>body</span>
      </WidgetCard>
    );

    expect(screen.getByRole("heading", { name: "Weather" })).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("calls onRemove when the remove button is clicked", () => {
    const onRemove = vi.fn();
    render(<WidgetCard title="Weather" onRemove={onRemove} />);

    fireEvent.click(screen.getByTitle("Remove widget"));

    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("does not let the remove click bubble up to the drag handle", () => {
    const onParentMouseDownTarget = vi.fn();
    render(
      <div onClick={onParentMouseDownTarget}>
        <WidgetCard title="Weather" onRemove={() => {}} />
      </div>
    );

    fireEvent.click(screen.getByTitle("Remove widget"));

    expect(onParentMouseDownTarget).not.toHaveBeenCalled();
  });
});
