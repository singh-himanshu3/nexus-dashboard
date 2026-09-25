import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import GithubWidget from "./GithubWidget";

const widget = { instanceId: "github-1" };

const user = { login: "facebook", name: "Meta", avatar_url: "https://avatar", html_url: "https://github.com/facebook" };

const mockGithub = ({ userStatus = 200, reposOk = true, repos = [] } = {}) => {
  const fetchMock = vi.fn(async (url) => {
    if (url.endsWith("/repos?sort=updated&per_page=3")) {
      return { ok: reposOk, status: reposOk ? 200 : 500, json: async () => repos };
    }
    return { ok: userStatus === 200, status: userStatus, json: async () => user };
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("GithubWidget", () => {
  it("renders the profile and repositories of the default user", async () => {
    const fetchMock = mockGithub({
      repos: [
        { id: 1, name: "react", html_url: "https://github.com/facebook/react", stargazers_count: 220500 },
        { id: 2, name: "small", html_url: "https://github.com/facebook/small", stargazers_count: 42 },
      ],
    });

    render(<GithubWidget widget={widget} />);

    expect(await screen.findByText("Meta")).toBeInTheDocument();
    expect(screen.getByText("@facebook")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "react" })).toHaveAttribute("href", "https://github.com/facebook/react");
    expect(fetchMock).toHaveBeenCalledWith("https://api.github.com/users/facebook");
    expect(localStorage.getItem("github-github-1")).toBe("facebook");
  });

  it("abbreviates star counts above a thousand", async () => {
    mockGithub({ repos: [{ id: 1, name: "react", stargazers_count: 220500 }] });

    render(<GithubWidget widget={widget} />);

    expect(await screen.findByText("⭐ 220.5k")).toBeInTheDocument();
  });

  it("falls back to the login when the profile has no name", async () => {
    const fetchMock = vi.fn(async (url) =>
      url.includes("/repos?")
        ? { ok: true, status: 200, json: async () => [] }
        : { ok: true, status: 200, json: async () => ({ login: "octocat" }) }
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<GithubWidget widget={widget} />);

    expect(await screen.findByText("octocat")).toBeInTheDocument();
  });

  it("shows an empty state when the user has no repositories", async () => {
    mockGithub({ repos: [] });

    render(<GithubWidget widget={widget} />);

    expect(await screen.findByText("No repositories found.")).toBeInTheDocument();
  });

  it("reports a missing user on a 404 response", async () => {
    mockGithub({ userStatus: 404 });

    render(<GithubWidget widget={widget} />);

    expect(await screen.findByText("User not found: facebook")).toBeInTheDocument();
  });

  it("reports a generic failure when the repos request fails", async () => {
    mockGithub({ reposOk: false });

    render(<GithubWidget widget={widget} />);

    expect(await screen.findByText("Failed to fetch data")).toBeInTheDocument();
  });

  it("rejects a blank username without hitting the API", async () => {
    localStorage.setItem("github-github-1", "  ");
    const fetchMock = mockGithub();

    render(<GithubWidget widget={widget} />);

    expect(await screen.findByText("Enter a GitHub username")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("searches for the submitted username and persists it", async () => {
    const fetchMock = mockGithub({ repos: [] });
    render(<GithubWidget widget={widget} />);
    await screen.findByText("Meta");

    const input = screen.getByPlaceholderText("Search Github user...");
    fireEvent.change(input, { target: { value: "vercel" } });
    fireEvent.submit(input.closest("form"));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("https://api.github.com/users/vercel"), {
      timeout: 3000,
    });
    expect(localStorage.getItem("github-github-1")).toBe("vercel");
  });
});
