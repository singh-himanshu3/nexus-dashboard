import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TasksWidget from "./TasksWidget";

const widget = { instanceId: "tasks-1" };
const storageKey = "tasks-tasks-1";

const stored = () => JSON.parse(localStorage.getItem(storageKey));

const addTask = (text) => {
  fireEvent.change(screen.getByPlaceholderText("Add a task..."), { target: { value: text } });
  fireEvent.submit(screen.getByPlaceholderText("Add a task...").closest("form"));
};

describe("TasksWidget", () => {
  it("seeds the default tasks and completed count on first render", () => {
    render(<TasksWidget widget={widget} />);

    expect(screen.getByText("Review PRs")).toBeInTheDocument();
    expect(screen.getByText("1 completed today")).toBeInTheDocument();
    expect(stored()).toHaveLength(3);
  });

  it("restores tasks previously saved for the same widget instance", () => {
    localStorage.setItem(storageKey, JSON.stringify([{ id: 9, text: "Saved task", completed: false }]));

    render(<TasksWidget widget={widget} />);

    expect(screen.getByText("Saved task")).toBeInTheDocument();
    expect(screen.queryByText("Review PRs")).not.toBeInTheDocument();
  });

  it("keeps tasks of different widget instances separate", () => {
    localStorage.setItem("tasks-tasks-2", JSON.stringify([{ id: 1, text: "Other instance", completed: false }]));

    render(<TasksWidget widget={{ instanceId: "tasks-2" }} />);

    expect(screen.getByText("Other instance")).toBeInTheDocument();
  });

  it("adds a trimmed task and clears the input", () => {
    render(<TasksWidget widget={widget} />);

    addTask("  Write tests  ");

    expect(screen.getByText("Write tests")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Add a task...")).toHaveValue("");
    expect(stored().at(-1)).toMatchObject({ text: "Write tests", completed: false });
  });

  it("ignores an empty or whitespace-only submission", () => {
    render(<TasksWidget widget={widget} />);

    addTask("   ");

    expect(stored()).toHaveLength(3);
  });

  it("toggles completion and updates the completed count", () => {
    render(<TasksWidget widget={widget} />);
    const [firstCheckbox] = screen.getAllByRole("checkbox");

    fireEvent.click(firstCheckbox);

    expect(firstCheckbox).toBeChecked();
    expect(screen.getByText("2 completed today")).toBeInTheDocument();

    fireEvent.click(firstCheckbox);

    expect(firstCheckbox).not.toBeChecked();
    expect(screen.getByText("1 completed today")).toBeInTheDocument();
  });

  it("deletes a task and persists the removal", () => {
    render(<TasksWidget widget={widget} />);

    fireEvent.click(screen.getAllByTitle("Delete task")[0]);

    expect(screen.queryByText("Review PRs")).not.toBeInTheDocument();
    expect(stored().map((t) => t.text)).toEqual(["Update docs", "Deploy to prod"]);
  });

  it("shows the empty state once every task is deleted", () => {
    render(<TasksWidget widget={widget} />);

    screen.getAllByTitle("Delete task").forEach(() => {
      fireEvent.click(screen.getAllByTitle("Delete task")[0]);
    });

    expect(screen.getByText("All done!")).toBeInTheDocument();
    expect(screen.queryByText(/completed today/)).not.toBeInTheDocument();
  });
});
