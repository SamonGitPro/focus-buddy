"""HTML view routes for Focus Buddy."""

from __future__ import annotations

from flask import Blueprint, current_app, render_template

from services.companions import get_catalog_payload

views_bp = Blueprint("views", __name__)


@views_bp.get("/")
def index():
    """Render the main Focus Buddy workspace."""
    state = current_app.extensions["session_service"].get_state()
    catalog = get_catalog_payload()
    return render_template("index.html", initial_state=state, catalog=catalog)
