import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import NewsWidget from "./NewsWidget";

const story = (id) => ({ id, title: `Story ${id}`, url: `https://example.com/${id}`, score: id * 10, by: `user${id}` });

const mockFetch = ({ topStoriesOk = true, ids = [1, 2, 3, 4, 5, 6] } = {}) => {
  const fetchMock = vi.fn(async (url) => {
    if (url.includes("topstories")) {
      return { ok: topStoriesOk, json: async () => ids };
    }
    const id = Number(url.match(/item\/(\d+)/)[1]);
    return { ok: true, json: async () => story(id) };
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("NewsWidget", () => {
  it("renders the top five stories with score and author", async () => {
    const fetchMock = mockFetch();

    render(<NewsWidget />);

    expect(await screen.findByText("Story 1")).toBeInTheDocument();
    expect(screen.getByText("Story 5")).toBeInTheDocument();
    expect(screen.queryByText("Story 6")).not.toBeInTheDocument();
    expect(screen.getByText("10 points by user1")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Story 1" })).toHaveAttribute("href", "https://example.com/1");
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  it("shows an error message when the top stories request fails", async () => {
    mockFetch({ topStoriesOk: false });

    render(<NewsWidget />);

    expect(await screen.findByText("Failed to fetch top stories")).toBeInTheDocument();
  });

  it("refetches the stories when the refresh button is clicked", async () => {
    const fetchMock = mockFetch();
    render(<NewsWidget />);
    await screen.findByText("Story 1");

    fireEvent.click(screen.getByTitle("Refresh"));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(12));
  });
});
