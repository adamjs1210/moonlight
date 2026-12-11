import { useEffect } from "react";
import { Cloud, CloudSnow, CloudSun, Droplets, MapPin, Sun, X } from "lucide-react";
import { WeatherData } from "../types";

interface WeatherModalProps {
  weather: WeatherData;
  open: boolean;
  onClose: () => void;
}

function WeatherIcon({ condition, className }: { condition: string; className?: string }) {
  const lower = condition.toLowerCase();
  if (lower.includes("snow")) return <CloudSnow className={className} />;
  if (lower.includes("partly")) return <CloudSun className={className} />;
  if (lower.includes("cloud")) return <Cloud className={className} />;
  return <Sun className={className} />;
}

export function WeatherModal({ weather, open, onClose }: WeatherModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Detailed Weather"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <MapPin className="h-4 w-4 text-sky-400" />
            <span>{weather.location}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close weather details"
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-3">
              <span className="text-5xl font-bold tabular-nums text-white">
                {weather.temp_f}°
              </span>
              <span className="text-lg text-slate-200">{weather.condition}</span>
            </div>
            <div className="mt-2 flex items-center gap-4 text-sm text-slate-300">
              <span>
                High: <strong className="text-white">{weather.high_f}°</strong>
              </span>
              <span>
                Low: <strong className="text-white">{weather.low_f}°</strong>
              </span>
              <span className="flex items-center gap-1 text-sky-300">
                <Droplets className="h-4 w-4" />
                {weather.rain_chance}% precip
              </span>
            </div>
          </div>
          <WeatherIcon condition={weather.condition} className="h-14 w-14 text-sky-300" />
        </div>

        <div className="mt-6 border-t border-white/10 pt-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Upcoming Forecast
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {weather.forecast.map((day) => (
              <div
                key={day.day}
                className="flex flex-col items-center rounded-xl border border-white/5 bg-slate-950/60 px-3 py-3 text-center"
              >
                <span className="text-sm font-semibold text-slate-200">{day.day}</span>
                <WeatherIcon
                  condition={day.condition}
                  className="my-2 h-7 w-7 text-sky-300"
                />
                <span className="text-xs text-slate-400">{day.condition}</span>
                <span className="mt-1 text-sm font-medium tabular-nums text-white">
                  {day.high_f}° / {day.low_f}°
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
