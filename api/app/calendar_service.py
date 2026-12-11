from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
import logging
import os
import re
import time as monotonic_time
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

import httpx
from icalendar import Calendar
import recurring_ical_events

logger = logging.getLogger(__name__)

VALID_COLORS = ("sky", "emerald", "amber", "rose")
_CALENDAR_ENV_PATTERN = re.compile(r"^CALENDAR_(\d+)$")
_ICS_CACHE: dict[str, tuple[float, bytes]] = {}


@dataclass(frozen=True)
class CalendarConfig:
    """Configuration for a single read-only ICS calendar feed."""

    name: str
    color: str
    url: str


def get_zoneinfo(tz_name: str) -> ZoneInfo:
    """Return a ZoneInfo instance for tz_name, falling back to UTC if invalid."""
    try:
        return ZoneInfo(tz_name)
    except (ZoneInfoNotFoundError, ValueError):
        logger.warning("Invalid timezone %r; falling back to UTC", tz_name)
        return ZoneInfo("UTC")


def load_calendar_configs() -> list[CalendarConfig]:
    """Read CALENDAR_1, CALENDAR_2, ... entries from environment variables."""
    numbered: list[tuple[int, str]] = []
    for key, value in os.environ.items():
        match = _CALENDAR_ENV_PATTERN.match(key)
        if match and value.strip():
            numbered.append((int(match.group(1)), value.strip()))

    numbered.sort(key=lambda item: item[0])

    configs: list[CalendarConfig] = []
    for idx, (_, raw) in enumerate(numbered):
        default_color = VALID_COLORS[idx % len(VALID_COLORS)]
        parts = [part.strip() for part in raw.split("|")]
        if len(parts) >= 3:
            name, color, url = parts[0], parts[1].lower(), "|".join(parts[2:]).strip()
        elif len(parts) == 2:
            name, color, url = parts[0], default_color, parts[1]
        else:
            name, color, url = f"Calendar {idx + 1}", default_color, parts[0]

        if color not in VALID_COLORS:
            color = default_color
        if url:
            configs.append(CalendarConfig(name=name or f"Calendar {idx + 1}", color=color, url=url))

    return configs


def _fetch_ics_bytes(url: str, cache_ttl_seconds: int) -> bytes | None:
    """Fetch ICS feed bytes with an in-memory TTL cache and stale-cache fallback."""
    now = monotonic_time.monotonic()
    cached = _ICS_CACHE.get(url)
    if cached and (now - cached[0]) < cache_ttl_seconds:
        return cached[1]

    try:
        response = httpx.get(url, timeout=15.0, follow_redirects=True)
        response.raise_for_status()
        data = response.content
        _ICS_CACHE[url] = (now, data)
        return data
    except Exception as exc:
        logger.warning("Failed to fetch ICS feed %s: %s", url, exc)
        return cached[1] if cached else None


def _format_event_time(local_dt: datetime, time_format: str) -> str:
    """Format a localized datetime into 12h or 24h display text."""
    if time_format == "24h":
        return f"{local_dt.hour:02d}:{local_dt.minute:02d}"
    hour_12 = local_dt.hour % 12 or 12
    period = "AM" if local_dt.hour < 12 else "PM"
    return f"{hour_12}:{local_dt.minute:02d} {period}"


def _parse_calendar_events(
    config: CalendarConfig,
    ics_bytes: bytes,
    target_tz: ZoneInfo,
    time_format: str,
    today_date: date,
    past_days: int,
    future_days: int,
) -> dict[int, list[tuple[tuple[int, float, str], dict]]]:
    """Parse and expand events from one ICS feed into day-offset buckets."""
    by_offset: dict[int, list[tuple[tuple[int, float, str], dict]]] = {}
    cal = Calendar.from_ical(ics_bytes)
    cal_tz_name = str(cal.get("X-WR-TIMEZONE", "")).strip()
    fallback_tz = get_zoneinfo(cal_tz_name) if cal_tz_name else target_tz

    min_date = today_date - timedelta(days=past_days)
    max_date = today_date + timedelta(days=future_days)
    window_start = datetime.combine(min_date, time.min, tzinfo=target_tz)
    window_end = datetime.combine(max_date + timedelta(days=1), time.min, tzinfo=target_tz)

    occurrences = recurring_ical_events.of(cal).between(window_start, window_end)

    for idx, component in enumerate(occurrences):
        dtstart_prop = component.get("DTSTART")
        if not dtstart_prop:
            continue

        dtstart = dtstart_prop.dt
        summary = str(component.get("SUMMARY", "Untitled Event")).strip() or "Untitled Event"
        uid = str(component.get("UID", f"evt-{idx}")).strip()
        location = str(component.get("LOCATION", "")).strip()
        description = str(component.get("DESCRIPTION", "")).strip()

        if isinstance(dtstart, date) and not isinstance(dtstart, datetime):
            dtend_prop = component.get("DTEND")
            raw_end = dtend_prop.dt if dtend_prop else dtstart + timedelta(days=1)
            end_date = raw_end.date() if isinstance(raw_end, datetime) else raw_end
            if end_date <= dtstart:
                end_date = dtstart + timedelta(days=1)

            cur = max(dtstart, min_date)
            limit = min(end_date, max_date + timedelta(days=1))
            while cur < limit:
                offset = (cur - today_date).days
                event_obj = {
                    "id": f"{config.name}-{uid}-{cur.isoformat()}",
                    "title": summary,
                    "time": "All Day",
                    "end_time": "",
                    "member": config.name,
                    "color": config.color,
                    "location": location,
                    "description": description,
                }
                by_offset.setdefault(offset, []).append(((0, 0.0, summary.lower()), event_obj))
                cur += timedelta(days=1)
        elif isinstance(dtstart, datetime):
            aware_start = dtstart if dtstart.tzinfo is not None else dtstart.replace(tzinfo=fallback_tz)
            local_start = aware_start.astimezone(target_tz)

            end_time_str = ""
            dtend_prop = component.get("DTEND")
            if dtend_prop and isinstance(dtend_prop.dt, datetime):
                raw_end = dtend_prop.dt
                aware_end = raw_end if raw_end.tzinfo is not None else raw_end.replace(tzinfo=fallback_tz)
                local_end = aware_end.astimezone(target_tz)
                end_time_str = _format_event_time(local_end, time_format)

            offset = (local_start.date() - today_date).days
            if -past_days <= offset <= future_days:
                event_obj = {
                    "id": f"{config.name}-{uid}-{local_start.isoformat()}",
                    "title": summary,
                    "time": _format_event_time(local_start, time_format),
                    "end_time": end_time_str,
                    "member": config.name,
                    "color": config.color,
                    "location": location,
                    "description": description,
                }
                sort_key = (1, local_start.timestamp(), summary.lower())
                by_offset.setdefault(offset, []).append((sort_key, event_obj))

    return by_offset


def get_calendar_events(
    timezone_name: str,
    time_format: str = "12h",
    past_days: int = 7,
    future_days: int = 14,
) -> dict:
    """Fetch, merge, and format events from all configured ICS calendars."""
    configs = load_calendar_configs()
    if not configs:
        return {
            "today_events": [],
            "events_by_offset": {},
            "week_events": [],
        }

    target_tz = get_zoneinfo(timezone_name)
    today_date = datetime.now(target_tz).date()
    cache_ttl = int(os.getenv("CALENDAR_CACHE_SECONDS", "300"))

    merged: dict[int, list[tuple[tuple[int, float, str], dict]]] = {
        offset: [] for offset in range(-past_days, future_days + 1)
    }

    for config in configs:
        ics_bytes = _fetch_ics_bytes(config.url, cache_ttl)
        if not ics_bytes:
            continue
        try:
            cal_events = _parse_calendar_events(
                config=config,
                ics_bytes=ics_bytes,
                target_tz=target_tz,
                time_format=time_format,
                today_date=today_date,
                past_days=past_days,
                future_days=future_days,
            )
            for offset, items in cal_events.items():
                merged.setdefault(offset, []).extend(items)
        except Exception as exc:
            logger.warning("Failed to parse ICS feed %s: %s", config.name, exc)

    events_by_offset: dict[str, list[dict]] = {}
    for offset, items in merged.items():
        items.sort(key=lambda pair: pair[0])
        events_by_offset[str(offset)] = [pair[1] for pair in items]

    week_events: list[dict] = []
    for offset in range(1, 6):
        day_date = today_date + timedelta(days=offset)
        day_label = day_date.strftime("%a")
        date_label = f"{day_date.strftime('%b')} {day_date.day}"
        for evt in events_by_offset.get(str(offset), []):
            week_events.append(
                {
                    "id": evt["id"],
                    "day": day_label,
                    "date": date_label,
                    "title": evt["title"],
                    "time": evt["time"],
                }
            )

    return {
        "today_events": events_by_offset.get("0", []),
        "events_by_offset": events_by_offset,
        "week_events": week_events,
    }
