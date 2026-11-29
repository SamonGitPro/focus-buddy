"""Domain services for Focus Buddy study sessions, progression, and companion gacha.

Keeps session tracking, Focus Aura penalties, XP/Coin rewards, and the bait shop
cleanly decoupled from Flask HTTP transport and storage backend details.
"""

from __future__ import annotations

import math
import random
from datetime import datetime, timezone
from typing import Any

from services.companions import (
    BASE_GRACE_SECONDS,
    DEFAULT_INVENTORY,
    DEFAULT_UPGRADES,
    DUPLICATE_REWARDS,
    RARITY_ORDER,
    build_refocus_message,
    get_bait,
    get_companion,
    get_companions_by_rarity,
    get_effective_grace_seconds,
    get_public_companion,
    get_upgrade,
)
from storage import StorageBackend

ALLOWED_STATUSES = {"idle", "running", "paused", "completed"}
AURA_GRACE_SECONDS = BASE_GRACE_SECONDS
AURA_STEP_SECONDS = 5
AURA_STEP_PENALTY = 5
AURA_MIN = 10
AURA_MAX = 100
AURA_COMPLETE_RESTORE = 20


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _format_minutes(duration_seconds: int) -> int | float:
    minutes = duration_seconds / 60
    if minutes.is_integer():
        return int(minutes)
    return round(minutes, 2)


def _extract_last_line(scratchpad: str) -> str:
    for line in reversed(scratchpad.splitlines()):
        stripped = line.strip()
        if stripped:
            return stripped
    return ""


def _apply_xp_and_level_ups(player: dict[str, Any], xp_earned: int) -> dict[str, Any]:
    """Add XP to player state, handle carry-over level-ups, and return level summary."""
    level_before = max(1, int(player.get("level", 1)))
    player["level"] = level_before
    player["xp"] = max(0, int(player.get("xp", 0))) + max(0, xp_earned)
    player["xp_to_next_level"] = int(player.get("xp_to_next_level", 100 * level_before))

    while player["xp"] >= player["xp_to_next_level"]:
        player["xp"] -= player["xp_to_next_level"]
        player["level"] += 1
        player["xp_to_next_level"] = 100 * player["level"]

    levels_gained = player["level"] - level_before
    return {
        "leveled_up": levels_gained > 0,
        "levels_gained": levels_gained,
        "level_before": level_before,
        "level_after": player["level"],
    }


class SessionService:
    """Manages active study sessions, Focus Aura, rewards, and bait shop/gacha."""

    def __init__(self, storage: StorageBackend) -> None:
        self.storage = storage

    def get_state(self) -> dict[str, Any]:
        """Return the current persisted workspace state."""
        state = self.storage.load()
        comp = state.get("player", {}).get("active_companion", {})
        if isinstance(comp, dict):
            comp["grace_seconds"] = get_effective_grace_seconds(comp.get("id", "snail"))
        return state

    def save_active_session(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Validate and persist updates to the active study session."""
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object.")

        def mutate(state: dict[str, Any]) -> dict[str, Any]:
            active = state["active_session"]

            if "goal" in payload:
                goal = payload["goal"]
                if not isinstance(goal, str):
                    raise ValueError("goal must be a string.")
                active["goal"] = goal.strip()[:200]

            if "duration_seconds" in payload:
                duration = payload["duration_seconds"]
                if not isinstance(duration, int) or isinstance(duration, bool) or duration < 1:
                    raise ValueError("duration_seconds must be a positive integer.")
                active["duration_seconds"] = duration

            if "remaining_seconds" in payload:
                remaining = payload["remaining_seconds"]
                if not isinstance(remaining, int) or isinstance(remaining, bool) or remaining < 0:
                    raise ValueError("remaining_seconds must be a non-negative integer.")
                active["remaining_seconds"] = remaining

            if "scratchpad" in payload:
                scratchpad = payload["scratchpad"]
                if not isinstance(scratchpad, str):
                    raise ValueError("scratchpad must be a string.")
                active["scratchpad"] = scratchpad[:5000]

            if "is_demo" in payload:
                if not isinstance(payload["is_demo"], bool):
                    raise ValueError("is_demo must be a boolean.")
                active["is_demo"] = payload["is_demo"]

            if "status" in payload:
                status = payload["status"]
                if status not in ALLOWED_STATUSES:
                    raise ValueError(f"status must be one of {sorted(ALLOWED_STATUSES)}.")
                active["status"] = status

            active["updated_at"] = _utc_now_iso()
            return state

        return self.storage.update(mutate)

    def handle_tab_return(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Deduct Focus Aura for tab switches past grace period, applying companion perks."""
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object.")

        away_seconds_raw = payload.get("away_seconds")
        if (
            not isinstance(away_seconds_raw, (int, float))
            or isinstance(away_seconds_raw, bool)
            or away_seconds_raw < 0
        ):
            raise ValueError("away_seconds must be a non-negative number.")

        away_seconds = float(away_seconds_raw)
        result_meta: dict[str, Any] = {}

        def mutate(state: dict[str, Any]) -> dict[str, Any]:
            player = state["player"]
            active = state["active_session"]

            if isinstance(payload.get("goal"), str):
                active["goal"] = payload["goal"].strip()[:200]
            if isinstance(payload.get("scratchpad"), str):
                active["scratchpad"] = payload["scratchpad"][:5000]
            if isinstance(payload.get("remaining_seconds"), int) and not isinstance(
                payload["remaining_seconds"], bool
            ):
                active["remaining_seconds"] = max(0, payload["remaining_seconds"])

            active_companion_id = player.get("active_companion", {}).get("id", "snail")
            companion_def = get_companion(active_companion_id)
            companion = player.get("active_companion") or get_public_companion(active_companion_id)

            current_aura = max(AURA_MIN, min(AURA_MAX, int(player.get("aura", AURA_MAX))))
            extra_grace = int(companion_def.get("extra_grace_seconds", 0))
            grace_seconds = AURA_GRACE_SECONDS + extra_grace
            aura_floor = max(AURA_MIN, int(companion_def.get("min_aura_floor", AURA_MIN)))
            effective_floor = min(current_aura, aura_floor)
            aura_loss_multiplier = float(companion_def.get("aura_loss_multiplier", 1.0))

            perk_applied: str | None = None
            if away_seconds <= grace_seconds:
                aura_lost = 0
                new_aura = current_aura
                grace_saved = True
                if extra_grace > 0 and away_seconds > AURA_GRACE_SECONDS:
                    perk_applied = (
                        f"{companion_def['name']}'s Perk: +{extra_grace}s Grace Period saved your Aura!"
                    )
            else:
                over_grace = away_seconds - grace_seconds
                steps = math.ceil(over_grace / AURA_STEP_SECONDS)
                unmitigated_loss = steps * AURA_STEP_PENALTY
                potential_loss = max(1, round(unmitigated_loss * aura_loss_multiplier))
                new_aura = max(effective_floor, current_aura - potential_loss)
                aura_lost = current_aura - new_aura
                grace_saved = False

                if aura_floor >= 50 and (current_aura - potential_loss) < effective_floor:
                    perk_applied = (
                        f"{companion_def['name']}'s Perk: Protected Focus Aura from dropping below 50%!"
                    )
                elif aura_loss_multiplier < 1.0 and unmitigated_loss > aura_lost:
                    perk_applied = (
                        f"{companion_def['name']}'s Perk: Halved Aura loss "
                        f"(-{aura_lost} instead of -{unmitigated_loss})!"
                    )

            player["aura"] = new_aura
            active["status"] = "paused"
            active["updated_at"] = _utc_now_iso()

            last_note = payload.get("last_note")
            if not isinstance(last_note, str):
                last_note = _extract_last_line(active.get("scratchpad", ""))
            else:
                last_note = last_note.strip()

            companion_message = build_refocus_message(
                companion=companion,
                goal=active.get("goal", ""),
                last_note=last_note,
                away_seconds=away_seconds,
                aura_lost=aura_lost,
                grace_seconds=grace_seconds,
            )

            result_meta.update(
                {
                    "aura": new_aura,
                    "aura_lost": aura_lost,
                    "grace_saved": grace_saved,
                    "grace_seconds": grace_seconds,
                    "away_seconds": round(away_seconds, 2),
                    "companion": companion,
                    "companion_message": companion_message,
                    "perk_applied": perk_applied,
                }
            )
            return state

        updated_state = self.storage.update(mutate)
        return {
            "state": updated_state,
            **result_meta,
        }

    def complete_session(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Log a completed session, award Aura-scaled XP/Coins with companion perks, and restore Aura."""
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object.")

        reward_summary: dict[str, Any] = {}

        def mutate(state: dict[str, Any]) -> dict[str, Any]:
            active = state["active_session"]
            player = state["player"]

            goal = payload.get("goal", active.get("goal", ""))
            if not isinstance(goal, str):
                raise ValueError("goal must be a string.")
            goal = goal.strip()[:200] or "Untitled Focus Session"

            duration_seconds = payload.get("duration_seconds", active.get("duration_seconds", 0))
            if (
                not isinstance(duration_seconds, int)
                or isinstance(duration_seconds, bool)
                or duration_seconds < 1
            ):
                raise ValueError("duration_seconds must be a positive integer.")

            is_demo = bool(payload.get("is_demo", active.get("is_demo", False)))
            scratchpad = payload.get("scratchpad", active.get("scratchpad", ""))
            if not isinstance(scratchpad, str):
                scratchpad = ""

            minutes_added = _format_minutes(duration_seconds)
            completed_at = _utc_now_iso()

            current_minutes = float(state["stats"].get("minutes_studied", 0))
            total_minutes = round(current_minutes + minutes_added, 2)
            if total_minutes.is_integer():
                total_minutes = int(total_minutes)

            state["stats"]["minutes_studied"] = total_minutes
            state["stats"]["sessions_completed"] = int(state["stats"].get("sessions_completed", 0)) + 1

            # Active companion perks, sanctuary upgrades & Aura scaling
            aura_at_completion = max(AURA_MIN, min(AURA_MAX, int(player.get("aura", AURA_MAX))))
            aura_multiplier = aura_at_completion / 100.0

            active_companion_id = player.get("active_companion", {}).get("id", "snail")
            companion_def = get_companion(active_companion_id)
            upgrades = player.setdefault("upgrades", dict(DEFAULT_UPGRADES))
            lamp_level = max(0, min(3, int(upgrades.get("desk_lamp", 0))))
            journal_level = max(0, min(3, int(upgrades.get("focus_journal", 0))))
            bell_level = max(0, min(3, int(upgrades.get("aura_bell", 0))))

            companion_xp_rate = float(companion_def.get("xp_bonus_rate", 0.0))
            long_min = int(companion_def.get("long_session_min_seconds", 0))
            mochi_eligible = (long_min and duration_seconds >= long_min) or (
                bool(companion_def.get("eligible_for_demo")) and is_demo
            )
            if mochi_eligible:
                companion_xp_rate += float(companion_def.get("long_session_xp_bonus_rate", 0.0))

            upgrade_xp_rate = lamp_level * 0.10
            base_xp = 25 if is_demo else max(1, round((duration_seconds / 60) * 10))
            scaled_base_xp = base_xp * aura_multiplier
            xp_without_bonus = max(1, round(scaled_base_xp))
            xp_with_companion = max(1, round(scaled_base_xp * (1 + companion_xp_rate)))
            xp_earned = max(1, round(scaled_base_xp * (1 + companion_xp_rate + upgrade_xp_rate)))
            companion_bonus_xp = max(0, xp_with_companion - xp_without_bonus)
            upgrade_bonus_xp = max(0, xp_earned - xp_with_companion)

            base_coins = 15 if is_demo else max(1, round((duration_seconds / 60) * 5))
            companion_coin_rate = float(companion_def.get("coin_bonus_rate", 0.0))
            upgrade_coin_rate = journal_level * 0.10
            scaled_base_coins = base_coins * aura_multiplier
            coins_without_bonus = max(1, round(scaled_base_coins))
            coins_with_companion = max(1, round(scaled_base_coins * (1 + companion_coin_rate)))
            coins_earned = max(
                1, round(scaled_base_coins * (1 + companion_coin_rate + upgrade_coin_rate))
            )
            companion_bonus_coins = max(0, coins_with_companion - coins_without_bonus)
            upgrade_bonus_coins = max(0, coins_earned - coins_with_companion)

            level_info = _apply_xp_and_level_ups(player, xp_earned)

            # Award coins & restore Aura (base +20 + Calm Aura Bell +5/level)
            player["coins"] = max(0, int(player.get("coins", 0))) + coins_earned
            upgrade_aura_bonus = bell_level * 5
            total_aura_restore_cap = AURA_COMPLETE_RESTORE + upgrade_aura_bonus
            new_aura = min(AURA_MAX, aura_at_completion + total_aura_restore_cap)
            aura_restored = new_aura - aura_at_completion
            player["aura"] = new_aura

            perk_parts: list[str] = []
            if companion_bonus_coins > 0:
                perk_parts.append(f"+{companion_bonus_coins} Coins")
            if companion_bonus_xp > 0:
                perk_parts.append(f"+{companion_bonus_xp} XP")
            if perk_parts:
                perk_applied = f"{companion_def['name']}'s Perk active: {' & '.join(perk_parts)}!"
            else:
                perk_applied = f"{companion_def['name']}'s Perk active: {companion_def['perk_text']}"

            record = {
                "goal": goal,
                "duration_seconds": duration_seconds,
                "minutes_studied": minutes_added,
                "is_demo": is_demo,
                "xp_earned": xp_earned,
                "coins_earned": coins_earned,
                "aura_at_completion": aura_at_completion,
                "aura_restored": aura_restored,
                "completed_at": completed_at,
            }
            state["completed_sessions"].append(record)

            active["goal"] = goal
            active["duration_seconds"] = duration_seconds
            active["remaining_seconds"] = 0
            active["scratchpad"] = scratchpad[:5000]
            active["is_demo"] = is_demo
            active["status"] = "completed"
            active["updated_at"] = completed_at

            reward_summary.update(
                {
                    "xp_earned": xp_earned,
                    "companion_bonus_xp": companion_bonus_xp,
                    "upgrade_bonus_xp": upgrade_bonus_xp,
                    "coins_earned": coins_earned,
                    "companion_bonus_coins": companion_bonus_coins,
                    "upgrade_bonus_coins": upgrade_bonus_coins,
                    "companion_name": companion_def["name"],
                    "perk_applied": perk_applied,
                    "aura_at_completion": aura_at_completion,
                    "aura_restored": aura_restored,
                    "upgrade_aura_bonus": upgrade_aura_bonus,
                    "aura_after": new_aura,
                    **level_info,
                }
            )
            return state

        updated_state = self.storage.update(mutate)
        return {
            "state": updated_state,
            "completed_record": updated_state["completed_sessions"][-1],
            "rewards": reward_summary,
            "perk_applied": reward_summary["perk_applied"],
        }

    def buy_bait(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Purchase bait if player meets level requirement and has enough Focus Coins."""
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object.")

        bait_id = payload.get("bait_id")
        if not isinstance(bait_id, str):
            raise ValueError("bait_id must be a string.")

        bait = get_bait(bait_id)
        if bait is None:
            raise ValueError(f"Unknown bait_id '{bait_id}'.")

        quantity = payload.get("quantity", 1)
        if not isinstance(quantity, int) or isinstance(quantity, bool) or quantity < 1 or quantity > 99:
            raise ValueError("quantity must be an integer between 1 and 99.")

        purchase_meta: dict[str, Any] = {}

        def mutate(state: dict[str, Any]) -> dict[str, Any]:
            player = state["player"]
            level = int(player.get("level", 1))
            if level < bait["unlock_level"]:
                raise ValueError(
                    f"{bait['name']} unlocks at Level {bait['unlock_level']} (you are Level {level})."
                )

            total_cost = bait["cost"] * quantity
            coins = int(player.get("coins", 0))
            if coins < total_cost:
                raise ValueError(
                    f"Not enough Focus Coins for {bait['name']} (need {total_cost}, have {coins})."
                )

            inventory = player.setdefault("inventory", dict(DEFAULT_INVENTORY))
            player["coins"] = coins - total_cost
            inventory[bait_id] = int(inventory.get(bait_id, 0)) + quantity

            purchase_meta.update(
                {
                    "bait": bait,
                    "quantity": quantity,
                    "coins_spent": total_cost,
                }
            )
            return state

        updated_state = self.storage.update(mutate)
        return {
            "state": updated_state,
            **purchase_meta,
        }

    def throw_bait(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Consume bait during break time to roll a weighted animal companion."""
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object.")

        bait_id = payload.get("bait_id")
        if not isinstance(bait_id, str):
            raise ValueError("bait_id must be a string.")

        bait = get_bait(bait_id)
        if bait is None:
            raise ValueError(f"Unknown bait_id '{bait_id}'.")

        throw_meta: dict[str, Any] = {}

        def mutate(state: dict[str, Any]) -> dict[str, Any]:
            if state["active_session"].get("status") == "running":
                raise ValueError(
                    "Finish your focus session first—your companions are waiting on break!"
                )

            player = state["player"]
            inventory = player.setdefault("inventory", dict(DEFAULT_INVENTORY))
            owned_count = int(inventory.get(bait_id, 0))
            if owned_count < 1:
                raise ValueError(f"You don't have any {bait['name']} left! Buy more in the shop.")

            inventory[bait_id] = owned_count - 1

            weights = [bait["rarity_weights"][tier] for tier in RARITY_ORDER]
            chosen_rarity = random.choices(RARITY_ORDER, weights=weights, k=1)[0]
            tier_pool = get_companions_by_rarity(chosen_rarity)
            chosen_creature = random.choice(tier_pool)
            public_creature = get_public_companion(chosen_creature["id"])

            unlocked = player.setdefault("unlocked_companions", ["snail"])
            is_duplicate = chosen_creature["id"] in unlocked

            duplicate_bonus = None
            level_info = None
            if is_duplicate:
                bonus_cfg = DUPLICATE_REWARDS[chosen_rarity]
                bonus_xp = bonus_cfg["xp"]
                bonus_coins = bonus_cfg["coins"]
                player["coins"] = int(player.get("coins", 0)) + bonus_coins
                level_info = _apply_xp_and_level_ups(player, bonus_xp)
                duplicate_bonus = {
                    "xp": bonus_xp,
                    "coins": bonus_coins,
                    **level_info,
                }
            else:
                unlocked.append(chosen_creature["id"])

            throw_meta.update(
                {
                    "bait": bait,
                    "rarity": chosen_rarity,
                    "caught_companion": public_creature,
                    "is_duplicate": is_duplicate,
                    "duplicate_bonus": duplicate_bonus,
                }
            )
            return state

        updated_state = self.storage.update(mutate)
        return {
            "state": updated_state,
            **throw_meta,
        }

    def set_active_companion(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Equip an unlocked companion as the active study buddy."""
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object.")

        companion_id = payload.get("companion_id")
        if not isinstance(companion_id, str):
            raise ValueError("companion_id must be a string.")

        meta: dict[str, Any] = {}

        def mutate(state: dict[str, Any]) -> dict[str, Any]:
            player = state["player"]
            unlocked = player.get("unlocked_companions", ["snail"])
            if companion_id not in unlocked:
                raise ValueError("You haven't unlocked that companion yet!")

            equipped = get_public_companion(companion_id)
            player["active_companion"] = equipped
            meta["active_companion"] = equipped
            return state

        updated_state = self.storage.update(mutate)
        return {
            "state": updated_state,
            **meta,
        }

    def buy_upgrade(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Purchase the next level of a Sanctuary Upgrade with Focus Coins."""
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object.")

        upgrade_id = payload.get("upgrade_id")
        if not isinstance(upgrade_id, str):
            raise ValueError("upgrade_id must be a string.")

        upgrade = get_upgrade(upgrade_id)
        if upgrade is None:
            raise ValueError(f"Unknown upgrade_id '{upgrade_id}'.")

        purchase_meta: dict[str, Any] = {}

        def mutate(state: dict[str, Any]) -> dict[str, Any]:
            player = state["player"]
            upgrades = player.setdefault("upgrades", dict(DEFAULT_UPGRADES))
            current_level = int(upgrades.get(upgrade_id, 0))
            max_level = int(upgrade["max_level"])

            if current_level >= max_level:
                raise ValueError(f"{upgrade['name']} is already at max level ({max_level}).")

            cost = int(upgrade["costs"][current_level])
            coins = int(player.get("coins", 0))
            if coins < cost:
                raise ValueError(
                    f"Not enough Focus Coins for {upgrade['name']} Lv. {current_level + 1} "
                    f"(need {cost}, have {coins})."
                )

            player["coins"] = coins - cost
            next_level = current_level + 1
            upgrades[upgrade_id] = next_level

            purchase_meta.update(
                {
                    "upgrade": upgrade,
                    "new_level": next_level,
                    "coins_spent": cost,
                }
            )
            return state

        updated_state = self.storage.update(mutate)
        return {
            "state": updated_state,
            **purchase_meta,
        }

    def reset_progress(self) -> dict[str, Any]:
        """Reset all persisted data.json progress to initial starter state."""
        fresh_state = self.storage.reset()
        return {"state": fresh_state}
