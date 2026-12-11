import os
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

ListType = Literal["grocery", "todo"]

DB_PATH = Path(os.getenv("DB_PATH", "/app/data/moonlight.db"))

STARTER_ITEMS: list[tuple[str, ListType, str, int]] = [
    ("g-1", "grocery", "Milk & Eggs", 0),
    ("g-2", "grocery", "Hot Cocoa Mix", 1),
    ("g-3", "grocery", "Apples & Bananas", 0),
    ("g-4", "grocery", "Sourdough Bread", 0),
    ("t-1", "todo", "Hang porch lights", 1),
    ("t-2", "todo", "Wrap teacher gifts", 0),
    ("t-3", "todo", "Refill bird feeder", 0),
]


def _get_connection() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=10.0)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initialize SQLite tables and seed starter items on first run."""
    with _get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS list_items (
                id TEXT PRIMARY KEY,
                list_type TEXT NOT NULL CHECK (list_type IN ('grocery', 'todo')),
                text TEXT NOT NULL,
                done INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS meta (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            )
            """
        )

        seeded = conn.execute(
            "SELECT value FROM meta WHERE key = 'lists_seeded'"
        ).fetchone()

        if seeded is None:
            now = datetime.now(timezone.utc)
            for idx, (item_id, list_type, text, done) in enumerate(STARTER_ITEMS):
                ts = datetime.fromtimestamp(
                    now.timestamp() + idx * 0.001, tz=timezone.utc
                ).isoformat()
                conn.execute(
                    """
                    INSERT OR IGNORE INTO list_items (id, list_type, text, done, created_at)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (item_id, list_type, text, done, ts),
                )
            conn.execute(
                "INSERT OR REPLACE INTO meta (key, value) VALUES ('lists_seeded', '1')"
            )
        conn.commit()


def _row_to_dict(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "text": row["text"],
        "done": bool(row["done"]),
    }


def get_lists() -> dict[str, list[dict]]:
    """Return all grocery and todo items ordered by creation time."""
    init_db()
    with _get_connection() as conn:
        rows = conn.execute(
            "SELECT id, list_type, text, done FROM list_items ORDER BY created_at ASC"
        ).fetchall()

    grocery: list[dict] = []
    todo: list[dict] = []
    for row in rows:
        item = _row_to_dict(row)
        if row["list_type"] == "grocery":
            grocery.append(item)
        else:
            todo.append(item)

    return {"grocery": grocery, "todo": todo}


def add_item(list_type: ListType, text: str) -> dict:
    """Insert a new item into the specified list and return it."""
    init_db()
    item_id = f"{list_type[0]}-{uuid.uuid4().hex[:10]}"
    created_at = datetime.now(timezone.utc).isoformat()
    with _get_connection() as conn:
        conn.execute(
            """
            INSERT INTO list_items (id, list_type, text, done, created_at)
            VALUES (?, ?, ?, 0, ?)
            """,
            (item_id, list_type, text, created_at),
        )
        conn.commit()

    return {"id": item_id, "text": text, "done": False}


def update_item(
    item_id: str,
    done: bool | None = None,
    text: str | None = None,
) -> dict | None:
    """Update done status and/or text for an item. Returns None if not found."""
    init_db()
    with _get_connection() as conn:
        existing = conn.execute(
            "SELECT id, text, done FROM list_items WHERE id = ?",
            (item_id,),
        ).fetchone()
        if existing is None:
            return None

        new_done = int(done) if done is not None else existing["done"]
        new_text = text if text is not None else existing["text"]

        conn.execute(
            "UPDATE list_items SET done = ?, text = ? WHERE id = ?",
            (new_done, new_text, item_id),
        )
        conn.commit()

    return {"id": item_id, "text": new_text, "done": bool(new_done)}


def delete_item(item_id: str) -> bool:
    """Delete an item by ID. Returns True if a row was deleted."""
    init_db()
    with _get_connection() as conn:
        cursor = conn.execute(
            "DELETE FROM list_items WHERE id = ?",
            (item_id,),
        )
        conn.commit()
        return cursor.rowcount > 0


def clear_completed(list_type: ListType) -> int:
    """Delete all completed items in the given list. Returns deleted count."""
    init_db()
    with _get_connection() as conn:
        cursor = conn.execute(
            "DELETE FROM list_items WHERE list_type = ? AND done = 1",
            (list_type,),
        )
        conn.commit()
        return cursor.rowcount
