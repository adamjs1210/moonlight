export type TempUnit = "f" | "c" | "both";

export function normalizeTempUnit(unit?: string): TempUnit {
  const normalized = (unit ?? "f").trim().toLowerCase();
  if (normalized === "c" || normalized === "both") return normalized;
  return "f";
}

export function fToC(tempF: number): number {
  return Math.round(((tempF - 32) * 5) / 9);
}

export function formatTemp(
  tempF: number,
  tempC?: number,
  unit?: string,
): string {
  const c = tempC ?? fToC(tempF);
  const mode = normalizeTempUnit(unit);
  if (mode === "c") return `${c}°C`;
  if (mode === "both") return `${c}°C / ${tempF}°F`;
  return `${tempF}°F`;
}

export function formatHighLow(
  highF: number,
  lowF: number,
  highC?: number,
  lowC?: number,
  unit?: string,
): string {
  const hc = highC ?? fToC(highF);
  const lc = lowC ?? fToC(lowF);
  const mode = normalizeTempUnit(unit);
  if (mode === "c") return `${hc}° / ${lc}°C`;
  if (mode === "both") return `${hc}°/${lc}°C · ${highF}°/${lowF}°F`;
  return `${highF}° / ${lowF}°F`;
}
