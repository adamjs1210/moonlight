import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from "lucide-react";

interface WeatherIconProps {
  condition: string;
  className?: string;
}

export function WeatherIcon({ condition, className = "h-5 w-5" }: WeatherIconProps) {
  const lower = condition.toLowerCase();
  if (lower.includes("thunder")) return <CloudLightning className={`${className} text-amber-300`} />;
  if (lower.includes("snow")) return <CloudSnow className={`${className} text-sky-300`} />;
  if (lower.includes("drizzle")) return <CloudDrizzle className={`${className} text-sky-300`} />;
  if (lower.includes("rain")) return <CloudRain className={`${className} text-sky-400`} />;
  if (lower.includes("fog")) return <CloudFog className={`${className} text-slate-300`} />;
  if (lower.includes("partly") || lower.includes("mostly")) {
    return <CloudSun className={`${className} text-amber-300`} />;
  }
  if (lower.includes("cloud") || lower.includes("overcast")) {
    return <Cloud className={`${className} text-slate-300`} />;
  }
  return <Sun className={`${className} text-amber-300`} />;
}
