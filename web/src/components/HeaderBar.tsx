import { useEffect, useState } from "react";
import {
  Cloud,
  CloudSnow,
  CloudSun,
  Droplets,
  Moon,
  Sun,
} from "lucide-react";
import { DashboardConfig, WeatherData } from "../types";

interface HeaderBarProps {
  config: DashboardConfig;
  weather: WeatherData;
  onOpenWeather: () => void;
}

function MiniWeatherIcon({ condition }: { condition: string }) {
  const lower = condition.toLowerCase();
  if (lower.includes("snow")) return <CloudSnow className="h-5 w-5 text-sky-300" />;
  if (lower.includes("partly")) return <CloudSun className="h-5 w-5 text-amber-300" />;
  if (lower.includes("cloud")) return <Cloud className="h-5 w-5 text-slate-300" />;
  return <Sun className="h-5 w-5 text-amber-300" />;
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
      {/* Left: TBD Moonlight Logo + Family Name */}
      <div className="flex items-center gap-3">
        <div
          title="Moonlight Logo (TBD)"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300 shadow-inner"
        >
          <Moon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            {config.family_name}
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
          <MiniWeatherIcon condition={weather.condition} />
          <span className="text-lg font-bold tabular-nums text-white">
            {weather.temp_f}°
          </span>
          <span className="text-slate-300">{weather.condition}</span>
        </div>

        <span className="hidden text-slate-600 sm:inline">|</span>

        <div className="flex items-center gap-3 text-xs text-slate-300 sm:text-sm">
          <span className="tabular-nums">
            H: <strong className="font-medium text-white">{weather.high_f}°</strong>{" "}
            L: <strong className="font-medium text-white">{weather.low_f}°</strong>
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
