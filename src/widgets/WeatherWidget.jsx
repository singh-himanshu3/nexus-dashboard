import { Sun, Moon } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { useWidgetSearch } from "../hooks/useWidgetSearch";
import WidgetSearchBar from "../components/widget/WidgetSearchBar";
import WidgetState, { SkeletonBlock } from "../components/widget/WidgetState";
import { fetchJson } from "../utils/fetchJson";

export default function WeatherWidget({ widget }) {
  const { debouncedQuery, inputValue, onInputChange, submitSearch } = useWidgetSearch({
    storagePrefix: "weather",
    instanceId: widget?.instanceId,
    defaultValue: "New York",
  });

  const { data, loading, error, refetch } = useApi(async () => {
    if (!debouncedQuery.trim()) throw new Error("Enter a city name");

    // 1. Geocoding API to get lat/long
    const geoData = await fetchJson(
      `https://geocoding-api.open-meteo.com/v1/search?name=${debouncedQuery}&count=1&language=en&format=json`,
      { errorMessage: "Failed to find city coordinates" }
    );

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`City not found: ${debouncedQuery}`);
    }

    const location = geoData.results[0];

    // 2. Weather API using the retrieved lat/long with hourly forecast
    const weatherData = await fetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current_weather=true&hourly=temperature_2m`,
      { errorMessage: "Failed to fetch weather" }
    );

    const currentTime = weatherData.current_weather?.time;
    let forecast = [];
    
    if (currentTime && weatherData.hourly?.time) {
      const currentIndex = weatherData.hourly.time.findIndex(t => t >= currentTime);
      if (currentIndex !== -1) {
        forecast = weatherData.hourly.time.slice(currentIndex + 1, currentIndex + 5).map((timeStr, idx) => {
          const date = new Date(timeStr);
          return {
            time: date.toLocaleTimeString([], { hour: 'numeric' }),
            temp: Math.round(weatherData.hourly.temperature_2m[currentIndex + 1 + idx])
          };
        });
      }
    }

    return {
      name: location.name,
      temperature: Math.round(weatherData.current_weather?.temperature),
      is_day: weatherData.current_weather?.is_day,
      forecast
    };
  }, [debouncedQuery]);

  return (
    <div className="flex flex-col h-full relative group">
      <WidgetSearchBar
        value={inputValue}
        onChange={onInputChange}
        onSubmit={submitSearch}
        placeholder="Search city..."
        loading={loading}
        onRefresh={refetch}
      />

      <WidgetState
        loading={loading}
        error={error}
        hasData={!!data}
        skeleton={
          <div className="animate-pulse flex-1 mt-2">
            <SkeletonBlock className="h-10 w-24 mb-2" />
            <SkeletonBlock className="h-4 w-32 mb-4" />
            <div className="flex justify-between mt-auto">
              {[1, 2, 3, 4].map(i => (
                <SkeletonBlock key={i} className="h-10 w-8" />
              ))}
            </div>
          </div>
        }
      >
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
      </WidgetState>
    </div>
  );
}
