"""Persistence layer for Focus Buddy.

Defines an abstract storage interface so Step 2+ can swap or extend
between JSON and SQLite backends without changing application services.
"""

from __future__ import annotations

import json
import os
import tempfile
import threading
from abc import ABC, abstractmethod
from copy import deepcopy
from pathlib import Path
from typing import Any

from services.companions import (
    DEFAULT_COMPANION_ID,
    DEFAULT_INVENTORY,
    DEFAULT_UPGRADES,
    get_public_companion,
)


def default_state() -> dict[str, Any]:
    """Return a fresh default state structure for Focus Buddy."""
    return {
        "schema_version": 4,
        "stats": {
            "minutes_studied": 0,
            "sessions_completed": 0,
        },
        "player": {
            "level": 1,
            "xp": 0,
            "xp_to_next_level": 100,
            "coins": 0,
            "aura": 100,
            "active_companion": get_public_companion(DEFAULT_COMPANION_ID),
            "unlocked_companions": [DEFAULT_COMPANION_ID],
            "inventory": deepcopy(DEFAULT_INVENTORY),
            "upgrades": deepcopy(DEFAULT_UPGRADES),
        },
        "active_session": {
            "goal": "",
            "duration_seconds": 25 * 60,
            "remaining_seconds": 25 * 60,
            "scratchpad": "",
            "is_demo": False,
            "status": "idle",
            "updated_at": None,
        },
        "completed_sessions": [],
    }


class StorageBackend(ABC):
    """Abstract persistence contract for Focus Buddy data."""

    @abstractmethod
    def load(self) -> dict[str, Any]:
        """Load the full application state."""

    @abstractmethod
    def save(self, state: dict[str, Any]) -> None:
        """Persist the full application state."""

    @abstractmethod
    def update(self, mutator: Any) -> dict[str, Any]:
        """Atomically load, mutate, and persist application state."""

    @abstractmethod
    def reset(self) -> dict[str, Any]:
        """Reset persisted state back to fresh defaults."""


class JsonStorage(StorageBackend):
    """Thread-safe, atomic JSON file storage backend."""

    def __init__(self, file_path: str | Path) -> None:
        self.file_path = Path(file_path)
        self._lock = threading.RLock()
        self._ensure_initialized()

    def _ensure_initialized(self) -> None:
        with self._lock:
            if not self.file_path.exists():
                self.file_path.parent.mkdir(parents=True, exist_ok=True)
                self._write_atomic(default_state())

    def _merge_defaults(self, data: dict[str, Any]) -> dict[str, Any]:
        base = default_state()
        if not isinstance(data, dict):
            return base

        merged = deepcopy(base)
        if isinstance(data.get("stats"), dict):
            merged["stats"].update(data["stats"])
        if isinstance(data.get("player"), dict):
            incoming_player = data["player"]
            for key in ("level", "xp", "xp_to_next_level", "coins", "aura"):
                if key in incoming_player and incoming_player[key] is not None:
                    merged["player"][key] = incoming_player[key]
            if isinstance(incoming_player.get("active_companion"), dict):
                merged["player"]["active_companion"].update(incoming_player["active_companion"])
            if isinstance(incoming_player.get("unlocked_companions"), list) and incoming_player["unlocked_companions"]:
                merged["player"]["unlocked_companions"] = incoming_player["unlocked_companions"]
            if isinstance(incoming_player.get("inventory"), dict):
                merged["player"]["inventory"].update(incoming_player["inventory"])
            if isinstance(incoming_player.get("upgrades"), dict):
                merged["player"]["upgrades"].update(incoming_player["upgrades"])
        if isinstance(data.get("active_session"), dict):
            merged["active_session"].update(data["active_session"])
        if isinstance(data.get("completed_sessions"), list):
            merged["completed_sessions"] = data["completed_sessions"]
        if isinstance(data.get("schema_version"), int):
            merged["schema_version"] = max(merged["schema_version"], data["schema_version"])

        # Fallback safety validations
        player = merged.setdefault("player", {})
        comp = player.get("active_companion")
        if not isinstance(comp, dict) or not comp.get("id"):
            player["active_companion"] = get_public_companion(DEFAULT_COMPANION_ID)
        else:
            default_comp = get_public_companion(comp.get("id", DEFAULT_COMPANION_ID))
            for k, v in default_comp.items():
                comp.setdefault(k, v)

        unlocked = player.setdefault("unlocked_companions", [])
        if not isinstance(unlocked, list) or not unlocked:
            player["unlocked_companions"] = [player["active_companion"]["id"]]
        elif player["active_companion"]["id"] not in unlocked:
            unlocked.insert(0, player["active_companion"]["id"])

        inv = player.setdefault("inventory", {})
        for bait_id, def_amt in DEFAULT_INVENTORY.items():
            if bait_id not in inv or not isinstance(inv[bait_id], (int, float)):
                inv[bait_id] = def_amt
        # Ensure at least 1 berry in starter inventory
        if inv.get("berry", 0) < 1:
            inv["berry"] = 1

        upg = player.setdefault("upgrades", {})
        for upg_id, def_lv in DEFAULT_UPGRADES.items():
            if upg_id not in upg or not isinstance(upg[upg_id], (int, float)):
                upg[upg_id] = def_lv

        return merged

    def _write_atomic(self, state: dict[str, Any]) -> None:
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp_path = tempfile.mkstemp(
            dir=str(self.file_path.parent),
            prefix=f".{self.file_path.stem}_",
            suffix=".tmp",
        )
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as handle:
                json.dump(state, handle, indent=2, ensure_ascii=False)
                handle.write("\n")
            os.replace(tmp_path, self.file_path)
        except Exception:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
            raise

    def load(self) -> dict[str, Any]:
        with self._lock:
            self._ensure_initialized()
            try:
                raw = self.file_path.read_text(encoding="utf-8")
                data = json.loads(raw) if raw.strip() else {}
            except (json.JSONDecodeError, OSError):
                data = {}
            return self._merge_defaults(data)

    def save(self, state: dict[str, Any]) -> None:
        with self._lock:
            self._write_atomic(self._merge_defaults(state))

    def update(self, mutator: Any) -> dict[str, Any]:
        with self._lock:
            state = self.load()
            updated = mutator(state)
            next_state = updated if updated is not None else state
            self.save(next_state)
            return deepcopy(next_state)

    def reset(self) -> dict[str, Any]:
        with self._lock:
            fresh = default_state()
            self._write_atomic(fresh)
            return deepcopy(fresh)
