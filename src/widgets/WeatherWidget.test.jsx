import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import WeatherWidget from "./WeatherWidget";

const widget = { instanceId: "weather-1" };

const geoResults = { results: [{ name: "New York", latitude: 40.7, longitude: -74 }] };

const weatherPayload = {
  current_weather: { temperature: 21.4, is_day: 1, time: "2024-05-01T10:00" },
  hourly: {
    time: ["2024-05-01T09:00", "2024-05-01T10:00", "2024-05-01T11:00", "2024-05-01T12:00", "2024-05-01T13:00", "2024-05-01T14:00"],
    temperature_2m: [15, 16, 17.4, 22.6, 25, 28],
  },
};

const mockWeather = ({ geo = geoResults, geoOk = true, weather = weatherPayload, weatherOk = true } = {}) => {
  const fetchMock = vi.fn(async (url) =>
    url.includes("geocoding")
      ? { ok: geoOk, json: async () => geo }
      : { ok: weatherOk, json: async () => weather }
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("WeatherWidget", () => {
  it("renders the current conditions for the default city", async () => {
    const fetchMock = mockWeather();

    render(<WeatherWidget widget={widget} />);

    expect(await screen.findByText("21°C")).toBeInTheDocument();
    expect(screen.getByText("Day")).toBeInTheDocument();
    expect(screen.getByText("New York")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("name=New York"));
    expect(localStorage.getItem("weather-weather-1")).toBe("New York");
  });

  it("renders the next four hourly temperatures after the current hour", async () => {
    mockWeather();

    render(<WeatherWidget widget={widget} />);

    await screen.findByText("21°C");
    expect(screen.getByText("17°")).toBeInTheDocument();
    expect(screen.getByText("23°")).toBeInTheDocument();
    expect(screen.getByText("25°")).toBeInTheDocument();
    expect(screen.getByText("28°")).toBeInTheDocument();
    expect(screen.queryByText("16°")).not.toBeInTheDocument();
  });

  it("shows the night label when the API reports night time", async () => {
    mockWeather({ weather: { ...weatherPayload, current_weather: { temperature: 8, is_day: 0, time: "2024-05-01T22:00" } } });

    render(<WeatherWidget widget={widget} />);

    expect(await screen.findByText("Night")).toBeInTheDocument();
  });

  it("renders without a forecast when hourly data is missing", async () => {
    mockWeather({ weather: { current_weather: { temperature: 12, is_day: 1, time: "2024-05-01T10:00" } } });

    render(<WeatherWidget widget={widget} />);

    expect(await screen.findByText("12°C")).toBeInTheDocument();
  });

  it("reports an unknown city when geocoding returns no results", async () => {
    mockWeather({ geo: { results: [] } });

    render(<WeatherWidget widget={widget} />);

    expect(await screen.findByText("City not found: New York")).toBeInTheDocument();
  });

  it("reports a geocoding failure", async () => {
    mockWeather({ geoOk: false });

    render(<WeatherWidget widget={widget} />);

    expect(await screen.findByText("Failed to find city coordinates")).toBeInTheDocument();
  });

  it("reports a forecast failure", async () => {
    mockWeather({ weatherOk: false });

    render(<WeatherWidget widget={widget} />);

    expect(await screen.findByText("Failed to fetch weather")).toBeInTheDocument();
  });

  it("rejects a blank city without hitting the API", async () => {
    localStorage.setItem("weather-weather-1", "  ");
    const fetchMock = mockWeather();

    render(<WeatherWidget widget={widget} />);

    expect(await screen.findByText("Enter a city name")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("searches for the submitted city and persists it", async () => {
    const fetchMock = mockWeather({ geo: { results: [{ name: "Paris", latitude: 48.8, longitude: 2.3 }] } });
    render(<WeatherWidget widget={widget} />);
    await screen.findByText("Paris");

    const input = screen.getByPlaceholderText("Search city...");
    fireEvent.change(input, { target: { value: "Paris" } });
    fireEvent.submit(input.closest("form"));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("name=Paris")), {
      timeout: 3000,
    });
    expect(localStorage.getItem("weather-weather-1")).toBe("Paris");
  });
});
