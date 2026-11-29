"""Companion roster, bait tiers, sanctuary upgrades, and perk/dialogue helpers."""

from __future__ import annotations

from copy import deepcopy
from typing import Any

RARITY_ORDER = ("Common", "Rare", "Legendary")
BASE_GRACE_SECONDS = 3

COMPANION_CATALOG: dict[str, dict[str, Any]] = {
    "snail": {
        "id": "snail",
        "name": "Shelly the Snail",
        "rarity": "Common",
        "display_rarity": "Starter",
        "emoji": "🐌",
        "perk_text": "+5% Focus Coins on completed sessions",
        "catch_hint": "Starter companion — already in your sanctuary!",
        "coin_bonus_rate": 0.05,
    },
    "frog": {
        "id": "frog",
        "name": "Pip the Study Frog",
        "rarity": "Common",
        "display_rarity": "Common",
        "emoji": "🐸",
        "perk_text": "+10% XP on completed sessions",
        "catch_hint": "Try Crunchy Berries in the Throw Zone.",
        "xp_bonus_rate": 0.10,
    },
    "hamster": {
        "id": "hamster",
        "name": "Nibbles the Hamster",
        "rarity": "Common",
        "display_rarity": "Common",
        "emoji": "🐹",
        "perk_text": "+2s Tab-Switch Grace Period",
        "catch_hint": "Try Crunchy Berries in the Throw Zone.",
        "extra_grace_seconds": 2,
    },
    "fox": {
        "id": "fox",
        "name": "Rusty the Scholar Fox",
        "rarity": "Rare",
        "display_rarity": "Rare",
        "emoji": "🦊",
        "perk_text": "+15% Focus Coins & +10% XP on completed sessions",
        "catch_hint": "Try Golden Apples or Mystic Truffles.",
        "coin_bonus_rate": 0.15,
        "xp_bonus_rate": 0.10,
    },
    "owl": {
        "id": "owl",
        "name": "Professor Hoot",
        "rarity": "Rare",
        "display_rarity": "Rare",
        "emoji": "🦉",
        "perk_text": "Cuts Aura loss from tab-switches in half (50% reduction)",
        "catch_hint": "Try Golden Apples or Mystic Truffles.",
        "aura_loss_multiplier": 0.5,
    },
    "red_panda": {
        "id": "red_panda",
        "name": "Mochi the Red Panda",
        "rarity": "Rare",
        "display_rarity": "Rare",
        "emoji": "🐼",
        "perk_text": "+20% XP on 25+ min sessions (and Demo Mode)",
        "catch_hint": "Try Golden Apples or Mystic Truffles.",
        "long_session_xp_bonus_rate": 0.20,
        "long_session_min_seconds": 25 * 60,
        "eligible_for_demo": True,
    },
    "dragon": {
        "id": "dragon",
        "name": "Ember the Study Dragon",
        "rarity": "Legendary",
        "display_rarity": "Legendary",
        "emoji": "🐉",
        "perk_text": "+30% Focus Coins & +25% XP on completed sessions",
        "catch_hint": "Try Mystic Truffles for 45% Legendary odds!",
        "coin_bonus_rate": 0.30,
        "xp_bonus_rate": 0.25,
    },
    "phoenix": {
        "id": "phoenix",
        "name": "Sol the Focus Phoenix",
        "rarity": "Legendary",
        "display_rarity": "Legendary",
        "emoji": "🔥",
        "perk_text": "Protects Focus Aura from dropping below 50%",
        "catch_hint": "Try Mystic Truffles for 45% Legendary odds!",
        "min_aura_floor": 50,
    },
}

DEFAULT_COMPANION_ID = "snail"

BAIT_CATALOG: dict[str, dict[str, Any]] = {
    "berry": {
        "id": "berry",
        "name": "Crunchy Berry",
        "emoji": "🫐",
        "unlock_level": 1,
        "cost": 10,
        "description": "A sweet forest snack that attracts cozy study critters.",
        "rarity_weights": {"Common": 75, "Rare": 20, "Legendary": 5},
    },
    "apple": {
        "id": "apple",
        "name": "Golden Apple",
        "emoji": "🍎",
        "unlock_level": 2,
        "cost": 30,
        "description": "Crisp orchard fruit prized by clever Rare scholars.",
        "rarity_weights": {"Common": 35, "Rare": 50, "Legendary": 15},
    },
    "truffle": {
        "id": "truffle",
        "name": "Mystic Truffle",
        "emoji": "🍄",
        "unlock_level": 3,
        "cost": 75,
        "description": "Rare starlit delicacy that lures Legendary companions.",
        "rarity_weights": {"Common": 10, "Rare": 45, "Legendary": 45},
    },
}

DEFAULT_INVENTORY: dict[str, int] = {
    "berry": 1,
    "apple": 0,
    "truffle": 0,
}

UPGRADE_CATALOG: dict[str, dict[str, Any]] = {
    "desk_lamp": {
        "id": "desk_lamp",
        "name": "Cozy Desk Lamp",
        "emoji": "🪔",
        "max_level": 3,
        "costs": [20, 50, 100],
        "perk_text": "+10% XP per level on completed sessions",
        "xp_bonus_per_level": 0.10,
    },
    "focus_journal": {
        "id": "focus_journal",
        "name": "Focus Journal",
        "emoji": "📓",
        "max_level": 3,
        "costs": [20, 50, 100],
        "perk_text": "+10% Focus Coins per level on completed sessions",
        "coin_bonus_per_level": 0.10,
    },
    "aura_bell": {
        "id": "aura_bell",
        "name": "Calm Aura Bell",
        "emoji": "🔔",
        "max_level": 3,
        "costs": [20, 50, 100],
        "perk_text": "+5 extra Aura restored on completed sessions per level",
        "aura_restore_per_level": 5,
    },
}

DEFAULT_UPGRADES: dict[str, int] = {
    "desk_lamp": 0,
    "focus_journal": 0,
    "aura_bell": 0,
}

DUPLICATE_REWARDS: dict[str, dict[str, int]] = {
    "Common": {"xp": 15, "coins": 5},
    "Rare": {"xp": 30, "coins": 15},
    "Legendary": {"xp": 60, "coins": 35},
}


def get_companion(companion_id: str) -> dict[str, Any]:
    """Return a copy of companion metadata, falling back to the starter snail."""
    data = COMPANION_CATALOG.get(companion_id) or COMPANION_CATALOG[DEFAULT_COMPANION_ID]
    return deepcopy(data)


def get_effective_grace_seconds(companion_id: str) -> int:
    """Return the tab-switch grace period in seconds for the given companion."""
    companion = get_companion(companion_id)
    return BASE_GRACE_SECONDS + int(companion.get("extra_grace_seconds", 0))


def get_public_companion(companion_id: str) -> dict[str, Any]:
    """Return companion fields suitable for JSON persistence and frontend rendering."""
    data = get_companion(companion_id)
    return {
        "id": data["id"],
        "name": data["name"],
        "rarity": data.get("display_rarity", data["rarity"]),
        "tier": data["rarity"],
        "emoji": data["emoji"],
        "perk_text": data["perk_text"],
        "catch_hint": data.get("catch_hint", ""),
        "grace_seconds": get_effective_grace_seconds(data["id"]),
    }


def get_companions_by_rarity(rarity: str) -> list[dict[str, Any]]:
    """Return all companions belonging to the given rarity tier."""
    return [
        deepcopy(item)
        for item in COMPANION_CATALOG.values()
        if item["rarity"] == rarity
    ]


def get_bait(bait_id: str) -> dict[str, Any] | None:
    """Return bait metadata if valid."""
    bait = BAIT_CATALOG.get(bait_id)
    return deepcopy(bait) if bait else None


def get_upgrade(upgrade_id: str) -> dict[str, Any] | None:
    """Return sanctuary upgrade metadata if valid."""
    upgrade = UPGRADE_CATALOG.get(upgrade_id)
    return deepcopy(upgrade) if upgrade else None


def get_catalog_payload() -> dict[str, Any]:
    """Return ordered bait, companion, and sanctuary upgrade catalogs for the frontend."""
    return {
        "base_grace_seconds": BASE_GRACE_SECONDS,
        "baits": [deepcopy(BAIT_CATALOG[key]) for key in ("berry", "apple", "truffle")],
        "companions": [get_public_companion(cid) for cid in COMPANION_CATALOG],
        "upgrades": [
            deepcopy(UPGRADE_CATALOG[uid])
            for uid in ("desk_lamp", "focus_journal", "aura_bell")
        ],
    }


def build_refocus_message(
    companion: dict[str, Any],
    goal: str,
    last_note: str,
    away_seconds: float,
    aura_lost: int,
    grace_seconds: int = BASE_GRACE_SECONDS,
) -> str:
    """Create a warm, playful companion message encouraging the student to resume."""
    name = companion.get("name", "Shelly the Snail")
    clean_goal = goal.strip() or "your study session"
    note_hint = (
        f'Your trail marker still says "{last_note}".'
        if last_note
        else "Leave a quick trail note when you're back so we never lose our spot!"
    )

    if aura_lost == 0 and away_seconds <= grace_seconds:
        return (
            f"{name} kept your spot warm! You ducked back inside the {grace_seconds}-second grace period "
            f'for "{clean_goal}". {note_hint}'
        )
    if aura_lost == 0:
        return (
            f"{name} held the Aura floor steady! Let's take a deep breath "
            f'and dive right back into "{clean_goal}". {note_hint}'
        )
    return (
        f"{name} noticed you drifted away! Our Focus Aura dipped by {aura_lost}, "
        f'but you\'ve still got plenty of momentum for "{clean_goal}". {note_hint}'
    )
