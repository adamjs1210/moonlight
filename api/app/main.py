import os
from pathlib import Path
from urllib.parse import quote
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.calendar_service import get_calendar_events

PHOTOS_DIR = Path(os.getenv("PHOTOS_DIR", "/app/photos"))
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
DEFAULT_PHOTO_ADVANCE_SECONDS = 900


def _get_photo_advance_seconds() -> int:
    raw = os.getenv("PHOTO_ADVANCE_SECONDS", str(DEFAULT_PHOTO_ADVANCE_SECONDS)).strip()
    try:
        return max(0, int(raw))
    except ValueError:
        return DEFAULT_PHOTO_ADVANCE_SECONDS

app = FastAPI(title="Moonlight API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Return basic service health status."""
    return {"status": "ok", "service": "moonlight-api"}


@app.get("/api/dashboard")
def get_dashboard_data() -> dict:
    """Return dashboard data using live ICS calendars when configured."""
    family_name = os.getenv("FAMILY_NAME", "Schrems")
    weather_location = os.getenv("WEATHER_LOCATION", "Chicago, IL")
    timezone = os.getenv("TIMEZONE", "Europe/London")
    time_format = os.getenv("TIME_FORMAT", "12h")

    calendar_data = get_calendar_events(timezone_name=timezone, time_format=time_format)

    return {
        "config": {
            "family_name": family_name,
            "weather_location": weather_location,
            "timezone": timezone,
            "time_format": time_format,
        },
        "today_events": calendar_data["today_events"],
        "events_by_offset": calendar_data["events_by_offset"],
        "week_events": calendar_data["week_events"],
        "weather": {
            "location": weather_location,
            "temp_f": 34,
            "condition": "Light Snow",
            "high_f": 38,
            "low_f": 26,
            "rain_chance": 20,
            "forecast": [
                {"day": "Sat", "high_f": 36, "low_f": 24, "condition": "Cloudy"},
                {"day": "Sun", "high_f": 41, "low_f": 28, "condition": "Sunny"},
                {"day": "Mon", "high_f": 39, "low_f": 27, "condition": "Partly Cloudy"},
            ],
        },
        "lists": {
            "grocery": [
                {"id": "g-1", "text": "Milk & Eggs", "done": False},
                {"id": "g-2", "text": "Hot Cocoa Mix", "done": True},
                {"id": "g-3", "text": "Apples & Bananas", "done": False},
                {"id": "g-4", "text": "Sourdough Bread", "done": False},
            ],
            "todo": [
                {"id": "t-1", "text": "Hang porch lights", "done": True},
                {"id": "t-2", "text": "Wrap teacher gifts", "done": False},
                {"id": "t-3", "text": "Refill bird feeder", "done": False},
            ],
        },
        "elf": {
            "name": "Jingle",
            "status": "Spotted near the kitchen cookie jar!",
            "days_until_christmas": 14,
        },
    }


@app.get("/api/photos")
def list_photos() -> dict:
    """Return sorted image URLs and auto-advance interval from env."""
    interval_seconds = _get_photo_advance_seconds()
    if not PHOTOS_DIR.is_dir():
        return {"photos": [], "interval_seconds": interval_seconds}

    files = sorted(
        p.name
        for p in PHOTOS_DIR.iterdir()
        if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
    )
    return {
        "photos": [f"/api/photos/{quote(name)}" for name in files],
        "interval_seconds": interval_seconds,
    }


@app.get("/api/photos/{filename}")
def get_photo(filename: str) -> FileResponse:
    """Serve a single image file from the mounted photos directory."""
    if Path(filename).name != filename:
        raise HTTPException(status_code=400, detail="Invalid filename")

    target = (PHOTOS_DIR / filename).resolve()
    photos_root = PHOTOS_DIR.resolve()
    if target.parent != photos_root or not target.is_file():
        raise HTTPException(status_code=404, detail="Photo not found")

    if target.suffix.lower() not in IMAGE_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported image format")

    return FileResponse(target)
