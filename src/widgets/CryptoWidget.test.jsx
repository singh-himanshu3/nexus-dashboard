import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import CryptoWidget from "./CryptoWidget";

const widget = { instanceId: "crypto-1" };

const mockPrice = (price) => {
  const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ price }) }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("CryptoWidget", () => {
  it("defaults to BTC and renders the formatted price", async () => {
    const fetchMock = mockPrice("42123.5");

    render(<CryptoWidget widget={widget} />);

    expect(await screen.findByText("$42,123.50")).toBeInTheDocument();
    expect(screen.getByText("BTC / USDT")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("symbol=BTCUSDT"));
    expect(localStorage.getItem("crypto-crypto-1")).toBe("BTC");
  });

  it("restores the coin saved for the widget instance", async () => {
    localStorage.setItem("crypto-crypto-1", "SOL");
    const fetchMock = mockPrice("100");

    render(<CryptoWidget widget={widget} />);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("symbol=SOLUSDT")));
    expect(screen.getByDisplayValue("SOL")).toBeInTheDocument();
  });

  it("uppercases the typed ticker and queries it on submit", async () => {
    const fetchMock = mockPrice("2000");
    render(<CryptoWidget widget={widget} />);
    await screen.findByText("$2,000.00");

    const input = screen.getByPlaceholderText("Search token (e.g., SOL)");
    fireEvent.change(input, { target: { value: "eth" } });
    expect(input).toHaveValue("ETH");
    fireEvent.submit(input.closest("form"));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("symbol=ETHUSDT")), {
      timeout: 3000,
    });
    expect(localStorage.getItem("crypto-crypto-1")).toBe("ETH");
  });

  it("reports an invalid coin pair on a 400 response", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 400, json: async () => ({}) })));

    render(<CryptoWidget widget={widget} />);

    expect(await screen.findByText("Invalid coin pair: BTCUSDT")).toBeInTheDocument();
  });

  it("reports a generic failure on other error responses", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })));

    render(<CryptoWidget widget={widget} />);

    expect(await screen.findByText("Failed to fetch price")).toBeInTheDocument();
  });

  it("rejects an empty ticker without hitting the API", async () => {
    localStorage.setItem("crypto-crypto-1", "   ");
    const fetchMock = mockPrice("1");

    render(<CryptoWidget widget={widget} />);

    expect(await screen.findByText("Enter a coin ticker")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refetches when the refresh button is clicked", async () => {
    const fetchMock = mockPrice("1");
    render(<CryptoWidget widget={widget} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByTitle("Refresh"));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });
});
