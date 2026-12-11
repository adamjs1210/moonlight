from __future__ import annotations

from datetime import datetime
import logging
import time
from zoneinfo import ZoneInfo

import httpx

logger = logging.getLogger(__name__)

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
WEATHER_CACHE_TTL_SECONDS = 900  # 15 minutes

_geo_cache: dict[str, tuple[float, float, str]] = {}
_weather_cache: dict[tuple[str, str, str], tuple[float, dict]] = {}


def _f_to_c(temp_f: float) -> int:
    return round((temp_f - 32.0) * 5.0 / 9.0)


def _wmo_to_condition(code: int) -> str:
    """Map Open-Meteo WMO weather codes to concise display labels."""
    if code == 0:
        return "Clear"
    if code == 1:
        return "Mostly Clear"
    if code == 2:
        return "Partly Cloudy"
    if code == 3:
        return "Overcast"
    if code in (45, 48):
        return "Fog"
    if code in (51, 53, 55, 56, 57):
        return "Drizzle"
    if code in (61, 66):
        return "Light Rain"
    if code in (63, 80, 81):
        return "Rain"
    if code in (65, 67, 82):
        return "Heavy Rain"
    if code in (71, 77, 85):
        return "Light Snow"
    if code == 73:
        return "Snow"
    if code in (75, 86):
        return "Heavy Snow"
    if code in (95, 96, 99):
        return "Thunderstorm"
    return "Cloudy"


def _score_geo_result(item: dict, hints: list[str]) -> int:
    haystack = " ".join(
        str(item.get(k, "")).lower()
        for k in ("name", "admin1", "admin2", "admin3", "country", "country_code")
    )
    return sum(1 for hint in hints if hint in haystack)


def _geocode_location(client: httpx.Client, location: str) -> tuple[float, float, str]:
    key = location.strip().lower()
    if key in _geo_cache:
        return _geo_cache[key]

    parts = [p.strip() for p in location.split(",") if p.strip()]
    primary_query = parts[0] if parts else location.strip()
    hints = [p.lower() for p in parts[1:]]

    resp = client.get(
        GEOCODING_URL,
        params={"name": primary_query, "count": 10, "language": "en", "format": "json"},
    )
    resp.raise_for_status()
    results = resp.json().get("results") or []

    if not results and primary_query != location.strip():
        resp = client.get(
            GEOCODING_URL,
            params={"name": location.strip(), "count": 5, "language": "en", "format": "json"},
        )
        resp.raise_for_status()
        results = resp.json().get("results") or []

    if not results:
        raise ValueError(f"Could not geocode location: {location}")

    best = max(results, key=lambda item: _score_geo_result(item, hints)) if hints else results[0]
    coords = (float(best["latitude"]), float(best["longitude"]), location)
    _geo_cache[key] = coords
    return coords


def _format_hour_label(iso_hour: str, time_format: str) -> str:
    dt = datetime.fromisoformat(iso_hour)
    if time_format.lower() == "24h":
        return dt.strftime("%H:%M")
    hour_12 = dt.strftime("%I").lstrip("0") or "12"
    return f"{hour_12} {dt.strftime('%p')}"


def _fallback_weather(location: str) -> dict:
    return {
        "location": location,
        "temp_f": 0,
        "temp_c": 0,
        "condition": "Unavailable",
        "high_f": 0,
        "high_c": 0,
        "low_f": 0,
        "low_c": 0,
        "rain_chance": 0,
        "hourly": [],
        "forecast": [],
    }


def get_weather(
    location: str,
    timezone_name: str = "UTC",
    time_format: str = "12h",
) -> dict:
    """Fetch current, hourly, and 3-day forecast from Open-Meteo with 15-min cache."""
    cache_key = (location.strip(), timezone_name.strip(), time_format.strip().lower())
    now_ts = time.monotonic()
    cached = _weather_cache.get(cache_key)
    if cached and (now_ts - cached[0]) < WEATHER_CACHE_TTL_SECONDS:
        return cached[1]

    try:
        with httpx.Client(timeout=10.0) as client:
            lat, lon, display_location = _geocode_location(client, location)
            resp = client.get(
                FORECAST_URL,
                params={
                    "latitude": lat,
                    "longitude": lon,
                    "current": "temperature_2m,weather_code",
                    "hourly": "temperature_2m,precipitation_probability,weather_code",
                    "daily": (
                        "weather_code,temperature_2m_max,"
                        "temperature_2m_min,precipitation_probability_max"
                    ),
                    "temperature_unit": "fahrenheit",
                    "timezone": timezone_name,
                    "forecast_days": 4,
                },
            )
            resp.raise_for_status()
            payload = resp.json()

        current = payload.get("current", {})
        daily = payload.get("daily", {})
        hourly = payload.get("hourly", {})

        temp_f = round(float(current.get("temperature_2m", 0)))
        current_code = int(current.get("weather_code", 3))

        daily_dates = daily.get("time", [])
        daily_codes = daily.get("weather_code", [])
        daily_max = daily.get("temperature_2m_max", [])
        daily_min = daily.get("temperature_2m_min", [])
        daily_precip = daily.get("precipitation_probability_max", [])

        today_high_f = round(float(daily_max[0])) if daily_max else temp_f
        today_low_f = round(float(daily_min[0])) if daily_min else temp_f
        today_rain = int(daily_precip[0]) if daily_precip else 0

        forecast = []
        for idx in range(1, min(4, len(daily_dates))):
            dt = datetime.fromisoformat(daily_dates[idx])
            hi_f = round(float(daily_max[idx]))
            lo_f = round(float(daily_min[idx]))
            forecast.append(
                {
                    "day": dt.strftime("%a"),
                    "high_f": hi_f,
                    "high_c": _f_to_c(hi_f),
                    "low_f": lo_f,
                    "low_c": _f_to_c(lo_f),
                    "condition": _wmo_to_condition(int(daily_codes[idx])),
                }
            )

        try:
            tz = ZoneInfo(timezone_name)
        except Exception:
            tz = ZoneInfo("UTC")
        current_hour_prefix = datetime.now(tz).strftime("%Y-%m-%dT%H:00")

        hourly_times = hourly.get("time", [])
        hourly_temps = hourly.get("temperature_2m", [])
        hourly_precips = hourly.get("precipitation_probability", [])
        hourly_codes = hourly.get("weather_code", [])

        start_idx = 0
        for i, t_str in enumerate(hourly_times):
            if t_str >= current_hour_prefix:
                start_idx = i
                break

        hourly_items = []
        for i in range(start_idx, min(start_idx + 24, len(hourly_times))):
            h_temp_f = round(float(hourly_temps[i]))
            h_precip = int(hourly_precips[i] or 0) if i < len(hourly_precips) else 0
            h_code = int(hourly_codes[i]) if i < len(hourly_codes) else 3
            hourly_items.append(
                {
                    "time": _format_hour_label(hourly_times[i], time_format),
                    "temp_f": h_temp_f,
                    "temp_c": _f_to_c(h_temp_f),
                    "precip_chance": h_precip,
                    "condition": _wmo_to_condition(h_code),
                }
            )

        result = {
            "location": display_location,
            "temp_f": temp_f,
            "temp_c": _f_to_c(temp_f),
            "condition": _wmo_to_condition(current_code),
            "high_f": today_high_f,
            "high_c": _f_to_c(today_high_f),
            "low_f": today_low_f,
            "low_c": _f_to_c(today_low_f),
            "rain_chance": today_rain,
            "hourly": hourly_items,
            "forecast": forecast,
        }
        _weather_cache[cache_key] = (now_ts, result)
        return result

    except Exception as exc:
        logger.warning("Failed to fetch Open-Meteo weather for %s: %s", location, exc)
        if cached:
            return cached[1]
        return _fallback_weather(location)
