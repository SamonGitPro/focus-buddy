"""JSON API routes for Focus Buddy."""

from __future__ import annotations

from flask import Blueprint, current_app, jsonify, request

api_bp = Blueprint("api", __name__, url_prefix="/api")


def _session_service():
    return current_app.extensions["session_service"]


@api_bp.get("/state")
def get_state():
    """Return the full persisted session, player, and inventory state."""
    state = _session_service().get_state()
    return jsonify(state), 200


@api_bp.post("/session/save")
def save_session():
    """Save active study goal, remaining time, and latest scratchpad note."""
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "Invalid or missing JSON payload."}), 400

    try:
        updated = _session_service().save_active_session(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(updated), 200


@api_bp.post("/tab-return")
def tab_return():
    """Handle user returning from another tab, deducting Focus Aura if past grace period."""
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "Invalid or missing JSON payload."}), 400

    try:
        result = _session_service().handle_tab_return(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(result), 200


@api_bp.post("/complete-session")
@api_bp.post("/session/complete")
def complete_session():
    """Log a completed study session and award XP, Focus Coins, and Aura restoration."""
    payload = request.get_json(silent=True)
    if payload is None:
        payload = {}

    try:
        result = _session_service().complete_session(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(result), 200


@api_bp.post("/buy-bait")
def buy_bait():
    """Purchase bait with Focus Coins if the player meets the unlock level."""
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "Invalid or missing JSON payload."}), 400

    try:
        result = _session_service().buy_bait(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(result), 200


@api_bp.post("/throw-bait")
def throw_bait():
    """Throw bait during break time to catch a random weighted animal companion."""
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "Invalid or missing JSON payload."}), 400

    try:
        result = _session_service().throw_bait(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(result), 200


@api_bp.post("/equip-companion")
@api_bp.post("/set-companion")
def set_companion():
    """Equip an unlocked creature as the active study companion."""
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "Invalid or missing JSON payload."}), 400

    try:
        result = _session_service().set_active_companion(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(result), 200


@api_bp.post("/buy-upgrade")
def buy_upgrade():
    """Purchase a Sanctuary Upgrade level using Focus Coins."""
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "Invalid or missing JSON payload."}), 400

    try:
        result = _session_service().buy_upgrade(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(result), 200


@api_bp.post("/reset-progress")
def reset_progress():
    """Reset all persisted data.json state for a clean demo start."""
    result = _session_service().reset_progress()
    return jsonify(result), 200
