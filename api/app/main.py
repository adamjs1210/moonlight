from contextlib import asynccontextmanager
from datetime import datetime, timezone
import os
from pathlib import Path
from urllib.parse import quote
import uuid
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from starlette.datastructures import UploadFile as StarletteUploadFile

from app.calendar_service import get_calendar_events
from app.plugins.elf import ELF_ASSETS_DIR, get_elf_data, is_elf_enabled, is_elf_image_unlocked
from app.lists_service import (
    ListType,
    add_item,
    clear_completed,
    delete_item,
    get_lists,
    init_db,
    update_item,
)
from app.notify_service import (
    cancel_pending_notification,
    schedule_list_notification,
)
from app.weather_service import get_weather

PHOTOS_DIR = Path(os.getenv("PHOTOS_DIR", "/app/photos"))
PHOTO_OVERLAY_DIR = Path(os.getenv("PHOTO_OVERLAY_DIR", "/app/photo-overlay"))
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
CONTENT_TYPE_TO_EXT = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}
DEFAULT_PHOTO_ADVANCE_SECONDS = 120
DEFAULT_PHOTO_MAX_COUNT = 20


def _get_photo_advance_seconds() -> int:
    raw = os.getenv("PHOTO_ADVANCE_SECONDS", str(DEFAULT_PHOTO_ADVANCE_SECONDS)).strip()
    try:
        return max(0, int(raw))
    except ValueError:
        return DEFAULT_PHOTO_ADVANCE_SECONDS


def _get_photo_max_count() -> int:
    raw = os.getenv("PHOTO_MAX_COUNT", str(DEFAULT_PHOTO_MAX_COUNT)).strip()
    try:
        return max(1, int(raw))
    except ValueError:
        return DEFAULT_PHOTO_MAX_COUNT

@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield
    cancel_pending_notification()


app = FastAPI(title="Moonlight API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_temp_unit() -> str:
    unit = os.getenv("TEMP_UNIT", "f").strip().lower()
    return unit if unit in {"f", "c", "both"} else "f"


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Return basic service health status."""
    return {"status": "ok", "service": "moonlight-api"}


@app.get("/api/weather")
def get_weather_endpoint() -> dict:
    """Return current weather, hourly forecast, and 3-day forecast."""
    weather_location = os.getenv("WEATHER_LOCATION", "Chicago, IL")
    timezone = os.getenv("TIMEZONE", "Europe/London")
    time_format = os.getenv("TIME_FORMAT", "12h")
    return get_weather(
        location=weather_location,
        timezone_name=timezone,
        time_format=time_format,
    )


@app.get("/api/dashboard")
def get_dashboard_data() -> dict:
    """Return dashboard data using live ICS calendars and Open-Meteo weather."""
    screen_name = os.getenv("SCREEN_NAME") or os.getenv("FAMILY_NAME", "Schrems Household")
    weather_location = os.getenv("WEATHER_LOCATION", "Chicago, IL")
    timezone = os.getenv("TIMEZONE", "Europe/London")
    time_format = os.getenv("TIME_FORMAT", "12h")
    temp_unit = _get_temp_unit()
    snowfall_theme = os.getenv("SNOWFALL_THEME", "false").strip().lower() in {
        "1",
        "true",
        "yes",
        "on",
    }
    fireworks_theme = os.getenv("FIREWORKS_THEME", "false").strip().lower() in {
        "1",
        "true",
        "yes",
        "on",
    }

    calendar_data = get_calendar_events(timezone_name=timezone, time_format=time_format)
    weather_data = get_weather(
        location=weather_location,
        timezone_name=timezone,
        time_format=time_format,
    )

    return {
        "config": {
            "screen_name": screen_name,
            "weather_location": weather_location,
            "timezone": timezone,
            "time_format": time_format,
            "temp_unit": temp_unit,
            "snowfall_theme": snowfall_theme,
            "fireworks_theme": fireworks_theme,
        },
        "today_events": calendar_data["today_events"],
        "events_by_offset": calendar_data["events_by_offset"],
        "week_events": calendar_data["week_events"],
        "weather": weather_data,
        "lists": get_lists(),
        "elf": get_elf_data(timezone_name=timezone),
    }


def _serve_image_from_dir(directory: Path, filename: str) -> FileResponse:
    """Safely serve a single image file from a configured directory."""
    if Path(filename).name != filename:
        raise HTTPException(status_code=400, detail="Invalid filename")

    target = (directory / filename).resolve()
    root = directory.resolve()
    if target.parent != root or not target.is_file():
        raise HTTPException(status_code=404, detail="Photo not found")

    if target.suffix.lower() not in IMAGE_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported image format")

    return FileResponse(target)


@app.get("/api/elf")
def get_elf_endpoint(date: str | None = None) -> dict:
    """Return Elf on the Shelf status and assigned image for today or an optional MM-DD date."""
    timezone = os.getenv("TIMEZONE", "Europe/London")
    return get_elf_data(timezone_name=timezone, override_key=date)


@app.get("/api/elf/image/{filename}")
def get_elf_image(filename: str) -> FileResponse:
    """Serve a single Elf on the Shelf image file."""
    timezone = os.getenv("TIMEZONE", "Europe/London")
    if not is_elf_enabled() or not is_elf_image_unlocked(filename, timezone_name=timezone):
        raise HTTPException(status_code=404, detail="Elf image not available")
    return _serve_image_from_dir(ELF_ASSETS_DIR, filename)


@app.get("/api/photos")
def list_photos() -> dict:
    """Return the most recently uploaded image URLs and auto-advance interval."""
    interval_seconds = _get_photo_advance_seconds()
    max_count = _get_photo_max_count()
    if not PHOTOS_DIR.is_dir():
        return {"photos": [], "interval_seconds": interval_seconds}

    files = sorted(
        (
            p
            for p in PHOTOS_DIR.iterdir()
            if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
        ),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )[:max_count]
    return {
        "photos": [f"/api/photos/{quote(p.name)}" for p in files],
        "interval_seconds": interval_seconds,
    }


def _resolve_upload_extension(filename: str | None, content_type: str | None) -> str | None:
    suffix = Path(filename or "").suffix.lower()
    if suffix in IMAGE_EXTENSIONS:
        return suffix
    if content_type:
        return CONTENT_TYPE_TO_EXT.get(content_type.split(";")[0].strip().lower())
    return None


@app.post("/api/photos", status_code=201)
async def upload_photos(request: Request) -> dict:
    """Save one or more uploaded images into the mounted photos directory."""
    PHOTOS_DIR.mkdir(parents=True, exist_ok=True)
    saved: list[str] = []

    content_type = request.headers.get("content-type", "")
    if content_type.startswith("multipart/form-data"):
        form = await request.form()
        for _key, value in form.multi_items():
            if not isinstance(value, StarletteUploadFile):
                continue
            ext = _resolve_upload_extension(value.filename, value.content_type)
            if not ext:
                continue
            data = await value.read()
            if not data:
                continue
            stamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
            target_name = f"{stamp}_{uuid.uuid4().hex[:6]}{ext}"
            (PHOTOS_DIR / target_name).write_bytes(data)
            saved.append(f"/api/photos/{quote(target_name)}")
    else:
        ext = _resolve_upload_extension(None, content_type)
        if ext:
            data = await request.body()
            if data:
                stamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
                target_name = f"{stamp}_{uuid.uuid4().hex[:6]}{ext}"
                (PHOTOS_DIR / target_name).write_bytes(data)
                saved.append(f"/api/photos/{quote(target_name)}")

    if not saved:
        raise HTTPException(
            status_code=400,
            detail="No valid image files found (supported: jpg, jpeg, png, webp, gif)",
        )

    return {"uploaded": saved, "count": len(saved)}


@app.get("/api/photos/{filename}")
def get_photo(filename: str) -> FileResponse:
    """Serve a single image file from the mounted photos directory."""
    return _serve_image_from_dir(PHOTOS_DIR, filename)


@app.get("/api/photo-overlay")
def get_photo_overlay() -> dict:
    """Return the newest image URL from the mounted photo-overlay directory."""
    if not PHOTO_OVERLAY_DIR.is_dir():
        return {"image_url": "/temp-panel.svg"}

    files = sorted(
        (
            p
            for p in PHOTO_OVERLAY_DIR.iterdir()
            if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
        ),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    if not files:
        return {"image_url": "/temp-panel.svg"}
    return {"image_url": f"/api/photo-overlay/{quote(files[0].name)}"}


@app.get("/api/photo-overlay/{filename}")
def get_photo_overlay_image(filename: str) -> FileResponse:
    """Serve a single image file from the mounted photo-overlay directory."""
    return _serve_image_from_dir(PHOTO_OVERLAY_DIR, filename)


class ListItemCreate(BaseModel):
    text: str


class ListItemUpdate(BaseModel):
    done: bool | None = None
    text: str | None = None


@app.get("/api/lists")
def read_lists() -> dict[str, list[dict]]:
    """Return all grocery and to-do items."""
    return get_lists()


@app.post("/api/lists/{list_type}", status_code=201)
def create_list_item(list_type: ListType, payload: ListItemCreate) -> dict:
    """Create a new item in the grocery or to-do list."""
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Item text cannot be empty")
    created = add_item(list_type, text)
    schedule_list_notification()
    return created


@app.patch("/api/lists/items/{item_id}")
def patch_list_item(item_id: str, payload: ListItemUpdate) -> dict:
    """Update an item's completion status or text."""
    text = payload.text.strip() if payload.text is not None else None
    if payload.text is not None and not text:
        raise HTTPException(status_code=400, detail="Item text cannot be empty")

    updated = update_item(item_id, done=payload.done, text=text)
    if updated is None:
        raise HTTPException(status_code=404, detail="List item not found")
    schedule_list_notification()
    return updated


@app.delete("/api/lists/items/{item_id}")
def remove_list_item(item_id: str) -> dict[str, bool]:
    """Delete a single list item."""
    if not delete_item(item_id):
        raise HTTPException(status_code=404, detail="List item not found")
    schedule_list_notification()
    return {"deleted": True}


@app.delete("/api/lists/{list_type}/completed")
def remove_completed_items(list_type: ListType) -> dict[str, int]:
    """Clear all completed items from the specified list."""
    deleted_count = clear_completed(list_type)
    if deleted_count > 0:
        schedule_list_notification()
    return {"deleted_count": deleted_count}
