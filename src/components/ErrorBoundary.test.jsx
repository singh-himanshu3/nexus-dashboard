import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ErrorBoundary from "./ErrorBoundary";

function Boom({ message }) {
  throw new Error(message);
}

let shouldThrow = true;
function Flaky() {
  if (shouldThrow) throw new Error("transient failure");
  return <span>recovered content</span>;
}

describe("ErrorBoundary", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("renders its children while they do not throw", () => {
    render(
      <ErrorBoundary>
        <span>widget content</span>
      </ErrorBoundary>
    );

    expect(screen.getByText("widget content")).toBeInTheDocument();
    expect(screen.queryByText("Widget Error")).not.toBeInTheDocument();
  });

  it("shows the thrown error message in the fallback UI", () => {
    render(
      <ErrorBoundary>
        <Boom message="crypto api exploded" />
      </ErrorBoundary>
    );

    expect(screen.getByText("Widget Error")).toBeInTheDocument();
    expect(screen.getByText("crypto api exploded")).toBeInTheDocument();
  });

  it("falls back to a generic message when the error has none", () => {
    render(
      <ErrorBoundary>
        <Boom message="" />
      </ErrorBoundary>
    );

    expect(screen.getByText("Something went wrong.")).toBeInTheDocument();
  });

  it("logs the caught error", () => {
    render(
      <ErrorBoundary>
        <Boom message="logged" />
      </ErrorBoundary>
    );

    expect(console.error).toHaveBeenCalledWith(
      "ErrorBoundary caught an error",
      expect.any(Error),
      expect.anything()
    );
  });

  it("isolates the crash from sibling children of other boundaries", () => {
    render(
      <>
        <ErrorBoundary>
          <Boom message="only me" />
        </ErrorBoundary>
        <ErrorBoundary>
          <span>still alive</span>
        </ErrorBoundary>
      </>
    );

    expect(screen.getByText("only me")).toBeInTheDocument();
    expect(screen.getByText("still alive")).toBeInTheDocument();
  });

  it("re-renders the children when Try Again is clicked", () => {
    shouldThrow = true;
    render(
      <ErrorBoundary>
        <Flaky />
      </ErrorBoundary>
    );
    expect(screen.getByText("transient failure")).toBeInTheDocument();

    shouldThrow = false;
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));

    expect(screen.getByText("recovered content")).toBeInTheDocument();
    expect(screen.queryByText("Widget Error")).not.toBeInTheDocument();
  });

  it("shows the fallback again when the retried child throws once more", () => {
    shouldThrow = true;
    render(
      <ErrorBoundary>
        <Flaky />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));

    expect(screen.getByText("Widget Error")).toBeInTheDocument();
  });
});
