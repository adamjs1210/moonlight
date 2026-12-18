import { useEffect, useState } from "react";
import { Droplets } from "lucide-react";
import { DashboardConfig, WeatherData } from "../types";
import { WeatherIcon } from "./WeatherIcon";
import { formatTemp } from "../utils/temperature";

interface HeaderBarProps {
  config: DashboardConfig;
  weather: WeatherData;
  onOpenWeather: () => void;
}

export function HeaderBar({
  config,
  weather,
  onOpenWeather,
}: HeaderBarProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const use12Hour = config.time_format.toLowerCase() !== "24h";

  let timeStr = "";
  let dateStr = "";
  try {
    timeStr = now.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: use12Hour,
      timeZone: config.timezone,
    });
    dateStr = now.toLocaleDateString([], {
      weekday: "long",
      month: "short",
      day: "numeric",
      timeZone: config.timezone,
    });
  } catch {
    timeStr = now.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: use12Hour,
    });
    dateStr = now.toLocaleDateString([], {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-2.5 backdrop-blur-md">
      {/* Left: Moonlight Logo + Family Name */}
      <div className="flex items-center gap-3">
        <div
          title="Moonlight"
          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-indigo-400/35 bg-gradient-to-br from-slate-900 to-indigo-950 shadow-inner"
        >
          <svg
            viewBox="0 0 40 40"
            className="h-10 w-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="moonlight-header-glow" cx="50%" cy="38%" r="42%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="20" cy="16" r="15" fill="url(#moonlight-header-glow)" />
            <circle cx="20" cy="15.5" r="7.5" fill="#e0f2fe" />
            <circle cx="22.8" cy="13.5" r="6" fill="#17163b" />
            <circle cx="10.5" cy="11" r="1.1" fill="#fbbf24" />
            <circle cx="30" cy="9.5" r="0.9" fill="#bae6fd" />
            <path
              d="M0 28.5C9 24 16 25.5 23 28.5c6 2.5 11.5 1.5 17-1.5v13H0V28.5Z"
              fill="#0284c7"
              fillOpacity="0.45"
            />
            <path
              d="M0 32.5C8 30 16 33.5 25 31c6-1.7 10.5-1 15 1v8H0v-7.5Z"
              fill="#0ea5e9"
              fillOpacity="0.65"
            />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            {config.screen_name}
          </h1>
        </div>
      </div>

      {/* Center: Miniature Weather Summary (clickable for details) */}
      <button
        type="button"
        onClick={onOpenWeather}
        title="View detailed weather"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-white/5 bg-slate-950/50 px-3.5 py-2 text-left text-sm transition hover:border-sky-400/30 hover:bg-slate-950/80"
      >
        <div className="flex items-center gap-2">
          <WeatherIcon condition={weather.condition} className="h-5 w-5" />
          <span className="text-lg font-bold tabular-nums text-white">
            {formatTemp(weather.temp_f, weather.temp_c, config.temp_unit)}
          </span>
          <span className="text-slate-300">{weather.condition}</span>
        </div>

        <span className="hidden text-slate-600 sm:inline">|</span>

        <div className="flex items-center gap-3 text-xs text-slate-300 sm:text-sm">
          <span className="tabular-nums">
            H:{" "}
            <strong className="font-medium text-white">
              {formatTemp(weather.high_f, weather.high_c, config.temp_unit)}
            </strong>{" "}
            L:{" "}
            <strong className="font-medium text-white">
              {formatTemp(weather.low_f, weather.low_c, config.temp_unit)}
            </strong>
          </span>
          <span className="flex items-center gap-1 text-sky-300 tabular-nums">
            <Droplets className="h-3.5 w-3.5" />
            {weather.rain_chance}%
          </span>
        </div>
      </button>

      {/* Right: Current Time & Date */}
      <div className="text-right">
        <div className="text-2xl font-semibold tabular-nums text-white sm:text-3xl">
          {timeStr}
        </div>
        <p className="text-xs text-slate-400 sm:text-sm">{dateStr}</p>
      </div>
    </header>
  );
}
