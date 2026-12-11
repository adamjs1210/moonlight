import { useState } from "react";
import { Droplets } from "lucide-react";
import { HourlyForecastItem } from "../types";
import { WeatherIcon } from "./WeatherIcon";
import { fToC, formatTemp, normalizeTempUnit } from "../utils/temperature";

interface HourlyWeatherChartProps {
  hourly: HourlyForecastItem[];
  tempUnit?: string;
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

function formatCompactTemp(item: HourlyForecastItem, unit?: string): string {
  const mode = normalizeTempUnit(unit);
  const c = item.temp_c ?? fToC(item.temp_f);
  if (mode === "c") return `${c}°`;
  if (mode === "both") return `${c}°/${item.temp_f}°`;
  return `${item.temp_f}°`;
}

function formatShortHour(label: string): string {
  return label.replace(" AM", "a").replace(" PM", "p");
}

export function HourlyWeatherChart({ hourly, tempUnit }: HourlyWeatherChartProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (hourly.length === 0) return null;

  const colWidth = 40;
  const width = hourly.length * colWidth;
  const height = 160;
  const topPad = 40;
  const bottomPad = 24;
  const plotHeight = height - topPad - bottomPad;
  const baselineY = height - bottomPad;

  const temps = hourly.map((h) => h.temp_f);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempSpan = Math.max(maxTemp - minTemp, 4);

  const tempPoints = hourly.map((h, i) => {
    const x = i * colWidth + colWidth / 2;
    const ratio = (h.temp_f - minTemp) / tempSpan;
    const y = topPad + plotHeight * (1 - ratio);
    return { x, y };
  });

  const precipPoints = hourly.map((h, i) => {
    const x = i * colWidth + colWidth / 2;
    const ratio = Math.min(Math.max(h.precip_chance, 0), 100) / 100;
    const y = baselineY - plotHeight * 0.85 * ratio;
    return { x, y };
  });

  const tempPath = buildSmoothPath(tempPoints);
  const precipLinePath = buildSmoothPath(precipPoints);
  const precipAreaPath = `${precipLinePath} L ${precipPoints[precipPoints.length - 1].x} ${baselineY} L ${precipPoints[0].x} ${baselineY} Z`;

  const active = hourly[Math.min(activeIndex, hourly.length - 1)];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-2.5 py-1 text-slate-200">
          <span className="font-semibold text-white">{active.time}</span>
          <span className="text-slate-500">·</span>
          <WeatherIcon condition={active.condition} className="h-3.5 w-3.5" />
          <span>{active.condition}</span>
          <span className="text-slate-500">·</span>
          <span className="font-semibold tabular-nums text-amber-300">
            {formatTemp(active.temp_f, active.temp_c, tempUnit)}
          </span>
          <span className="flex items-center gap-0.5 tabular-nums text-sky-300">
            <Droplets className="h-3 w-3" />
            {active.precip_chance}%
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-3 rounded-full bg-amber-400" />
            Temp
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-3 rounded-sm bg-sky-400/50 ring-1 ring-sky-400/60" />
            Precip %
          </span>
        </div>
      </div>

      <div className="w-full rounded-xl border border-white/5 bg-slate-950/60 pb-1 select-none">
        {/* Top row: 24-hour times + icons */}
        <div
          className="grid w-full"
          style={{ gridTemplateColumns: `repeat(${hourly.length}, minmax(0, 1fr))` }}
        >
          {hourly.map((hour, idx) => {
            const isActive = idx === activeIndex;
            const showHour = idx % 2 === 0 || isActive;
            return (
              <button
                key={hour.time}
                type="button"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex flex-col items-center pt-2 pb-1 text-center transition ${
                  isActive ? "bg-white/5" : "hover:bg-white/[0.03]"
                }`}
              >
                <span
                  className={`text-[10px] leading-none font-medium tabular-nums ${
                    isActive
                      ? "text-white"
                      : showHour
                        ? "text-slate-400"
                        : "text-transparent"
                  }`}
                >
                  {formatShortHour(hour.time)}
                </span>
                <WeatherIcon condition={hour.condition} className="mt-1 h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>

        {/* Full-width non-scrolling SVG graph */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full"
          preserveAspectRatio="none"
        >
            <defs>
              <linearGradient id="precipShadowGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.06" />
              </linearGradient>
            </defs>

          <line
            x1={0}
            y1={baselineY}
            x2={width}
            y2={baselineY}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={1}
          />

          {/* Blue precipitation shadow behind temp line */}
          <path d={precipAreaPath} fill="url(#precipShadowGrad)" />
          <path
            d={precipLinePath}
            fill="none"
            stroke="rgba(56, 189, 248, 0.55)"
            strokeWidth={1.5}
            strokeDasharray="3 3"
          />

          {/* Temperature line */}
          <path
            d={tempPath}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={2.5}
            strokeLinecap="round"
          />

          {/* Interactive columns, dots, and sparse labels to avoid overlap */}
          {hourly.map((hour, idx) => {
            const pt = tempPoints[idx];
            const isActive = idx === activeIndex;
            const showTempLabel = idx % 3 === 0 || isActive;
            const showPrecipLabel = hour.precip_chance > 0 && (idx % 3 === 0 || isActive);

            return (
              <g
                key={hour.time}
                className="cursor-pointer"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
              >
                <rect
                  x={idx * colWidth}
                  y={0}
                  width={colWidth}
                  height={height}
                  fill="transparent"
                />
                {isActive && (
                  <line
                    x1={pt.x}
                    y1={8}
                    x2={pt.x}
                    y2={baselineY}
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth={1}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 4.5 : 2.75}
                  fill={isActive ? "#ffffff" : "#fbbf24"}
                  stroke="#0f172a"
                  strokeWidth={1.5}
                />
                {showTempLabel && (
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isActive ? "700" : "500"}
                    fill={isActive ? "#ffffff" : "#cbd5e1"}
                  >
                    {formatCompactTemp(hour, tempUnit)}
                  </text>
                )}
                {showPrecipLabel && (
                  <text
                    x={pt.x}
                    y={height - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#7dd3fc"
                  >
                    {hour.precip_chance}%
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
