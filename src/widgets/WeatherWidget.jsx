import { useState, useEffect } from "react";
import { useApi } from "../hooks/useApi";
import { useDebounce } from "../hooks/useDebounce";
import { RefreshCw, Search, Sun, Moon } from "lucide-react";
import { widgetStorageKey } from "../constants/widgets";
import { readStorage, writeStorage } from "../lib/storage";

export default function WeatherWidget({ widget }) {
  const storageKey = widgetStorageKey(widget);
  const [city, setCity] = useState(() => readStorage(storageKey) || "New York");
  const [cityInput, setCityInput] = useState(city);

  // Save to localStorage when it changes
  useEffect(() => {
    writeStorage(storageKey, city);
  }, [city, storageKey]);

  const debouncedCity = useDebounce(city, 600); // Wait 600ms before searching

  const { data, loading, error, refetch } = useApi(async ({ signal }) => {
    if (!debouncedCity.trim()) throw new Error("Enter a city name");

    // 1. Geocoding API to get lat/long
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(debouncedCity)}&count=1&language=en&format=json`, { signal });
    if (!geoRes.ok) throw new Error("Failed to find city coordinates");
    const geoData = await geoRes.json();
    
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`City not found: ${debouncedCity}`);
    }
    
    const location = geoData.results[0];

    // 2. Weather API using the retrieved lat/long with hourly forecast
    // timezone=auto makes the naive timestamps below genuinely local to the
    // location, so `new Date(...)` labels the forecast hours correctly.
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current_weather=true&hourly=temperature_2m&timezone=auto`, { signal });
    if (!weatherRes.ok) throw new Error("Failed to fetch weather");
    const weatherData = await weatherRes.json();

    const currentTime = weatherData.current_weather?.time;
    let forecast = [];
    
    if (currentTime && weatherData.hourly?.time) {
      const currentIndex = weatherData.hourly.time.findIndex(t => t >= currentTime);
      if (currentIndex !== -1) {
        forecast = weatherData.hourly.time
          .slice(currentIndex + 1, currentIndex + 5)
          .map((timeStr, idx) => ({
            time: new Date(timeStr).toLocaleTimeString([], { hour: 'numeric' }),
            temp: weatherData.hourly.temperature_2m?.[currentIndex + 1 + idx]
          }))
          // The two hourly arrays are only parallel while both have data; a
          // missing reading would otherwise render as "NaN°".
          .filter((f) => Number.isFinite(f.temp))
          .map((f) => ({ ...f, temp: Math.round(f.temp) }));
      }
    }

    return {
      name: location.name,
      temperature: Math.round(weatherData.current_weather?.temperature),
      is_day: weatherData.current_weather?.is_day,
      forecast
    };
  }, [debouncedCity]); // Re-run whenever the debounced city changes

  const handleSearch = (e) => {
    e.preventDefault();
    setCity(cityInput);
  };

  return (
    <div className="flex flex-col h-full relative group">
      {/* Header controls */}
      <div className="relative mb-2 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-orange-600 dark:text-orange-500" />
          <form onSubmit={handleSearch}>
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Search city..."
              className="w-full text-sm pl-7 pr-2 py-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-none focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all placeholder-slate-400 dark:placeholder-slate-500"
            />
          </form>
        </div>
        <button 
          onClick={refetch}
          className="p-1 text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 transition-colors focus:outline-none"
          title="Refresh"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {loading && !data ? (
        <div className="animate-pulse flex-1 mt-2">
          <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32 mb-4"></div>
          <div className="flex justify-between mt-auto">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-10 w-8 bg-slate-200 dark:bg-slate-700 rounded"></div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="text-sm text-red-500 dark:text-red-400 mt-2">{error}</div>
      ) : (
        <div className="mt-1 flex-1 flex flex-col justify-center gap-3">
          <div>
            <div className="text-4xl font-bold text-slate-900 dark:text-slate-100 transition-colors">
              {data?.temperature}°C
            </div>
            <div className="text-slate-500 dark:text-slate-400 mt-1 font-medium flex items-center gap-2 transition-colors">
              <span className="flex items-center gap-1.5">
                {data?.is_day ? <Sun size={14} /> : <Moon size={14} />}
                {data?.is_day ? "Day" : "Night"}
              </span>
              <span>•</span>
              <span className="truncate">{data?.name}</span>
            </div>
          </div>
          
          {/* 4-Hour Forecast */}
          {data?.forecast && data.forecast.length > 0 && (
            <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
              {data.forecast.map((f, i) => (
                <div key={i} className="flex flex-col items-center">
                  <span className="text-[10px] uppercase text-slate-400 dark:text-slate-500 font-semibold">{f.time}</span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{f.temp}°</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
