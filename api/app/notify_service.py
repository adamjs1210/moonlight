import os
import threading
from urllib.parse import quote
import httpx

from app.lists_service import get_lists

DEFAULT_NOTIFY_DELAY_SECONDS = 30.0
DEFAULT_SHORTCUT_NAME = "Copy Grocery List"
PLACEHOLDER_TOKEN = "your_long_lived_access_token_here"

_lock = threading.Lock()
_timer: threading.Timer | None = None


def _get_notify_delay() -> float:
    raw = os.getenv("LIST_NOTIFY_DELAY_SECONDS", str(DEFAULT_NOTIFY_DELAY_SECONDS)).strip()
    try:
        return max(0.0, float(raw))
    except ValueError:
        return DEFAULT_NOTIFY_DELAY_SECONDS


def _get_ha_config() -> tuple[str, str, list[str]] | None:
    ha_url = os.getenv("HA_URL", "").strip().rstrip("/")
    ha_token = os.getenv("HA_TOKEN", "").strip()
    raw_services = os.getenv("HA_NOTIFY_SERVICES", "").strip() or os.getenv("HA_NOTIFY_SERVICE", "").strip()

    if not ha_url or not ha_token or ha_token == PLACEHOLDER_TOKEN or not raw_services:
        return None

    services: list[str] = []
    for entry in raw_services.split(","):
        cleaned = entry.strip()
        if not cleaned:
            continue
        if cleaned.startswith("notify."):
            cleaned = cleaned[len("notify."):]
        if cleaned:
            services.append(cleaned)

    if not services:
        return None

    return ha_url, ha_token, services


def _format_list_section(label: str, items: list[dict]) -> list[str]:
    lines = [f"{label} ({len(items)}):"]
    if not items:
        lines.append("  (empty)")
        return lines

    for item in items:
        mark = "☑" if item.get("done") else "☐"
        lines.append(f"  {mark} {item.get('text', '')}")
    return lines


def _format_lists_message(lists: dict[str, list[dict]]) -> str:
    grocery_lines = _format_list_section("Grocery", lists.get("grocery", []))
    todo_lines = _format_list_section("To-Do", lists.get("todo", []))
    return "\n".join([*grocery_lines, "", *todo_lines])


def _build_grocery_shortcut_uri(lists: dict[str, list[dict]]) -> str | None:
    unchecked = [
        item.get("text", "").strip()
        for item in lists.get("grocery", [])
        if not item.get("done") and item.get("text", "").strip()
    ]
    if not unchecked:
        return None

    shortcut_name = os.getenv("HA_GROCERY_SHORTCUT_NAME", DEFAULT_SHORTCUT_NAME).strip() or DEFAULT_SHORTCUT_NAME
    grocery_text = "\n".join(unchecked)
    return (
        f"shortcuts://run-shortcut?name={quote(shortcut_name)}"
        f"&input=text&text={quote(grocery_text)}"
    )


def _send_list_notification() -> None:
    config = _get_ha_config()
    if config is None:
        return

    ha_url, ha_token, services = config
    try:
        lists = get_lists()
        message = _format_lists_message(lists)
        headers = {
            "Authorization": f"Bearer {ha_token}",
            "Content-Type": "application/json",
        }
        payload: dict = {
            "title": "Moonlight Lists",
            "message": message,
        }
        shortcut_uri = _build_grocery_shortcut_uri(lists)
        if shortcut_uri:
            payload["data"] = {
                "url": shortcut_uri,
                "actions": [
                    {
                        "action": "URI",
                        "title": "Copy Grocery List",
                        "uri": shortcut_uri,
                    }
                ],
            }

        with httpx.Client(timeout=5.0) as client:
            for service in services:
                try:
                    client.post(
                        f"{ha_url}/api/services/notify/{service}",
                        headers=headers,
                        json=payload,
                    )
                except Exception:
                    pass
    except Exception:
        pass


def schedule_list_notification() -> None:
    """Schedule (or reset) a debounced Home Assistant list notification."""
    if _get_ha_config() is None:
        return

    delay = _get_notify_delay()
    with _lock:
        global _timer
        if _timer is not None:
            _timer.cancel()
        _timer = threading.Timer(delay, _send_list_notification)
        _timer.daemon = True
        _timer.start()


def cancel_pending_notification() -> None:
    """Cancel any pending notification timer on shutdown."""
    with _lock:
        global _timer
        if _timer is not None:
            _timer.cancel()
            _timer = None
