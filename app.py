"""Focus Buddy Flask application entrypoint."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from flask import Flask

from routes import api_bp, views_bp
from services import SessionService
from storage import JsonStorage

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DATA_FILE = BASE_DIR / "data.json"


def create_app(config: dict[str, Any] | None = None) -> Flask:
    """Create and configure the Focus Buddy Flask application."""
    app = Flask(__name__)
    app.config.from_mapping(
        DATA_FILE=os.environ.get("DATA_FILE", str(DEFAULT_DATA_FILE)),
    )
    if config:
        app.config.update(config)

    storage = JsonStorage(app.config["DATA_FILE"])
    app.extensions["storage"] = storage
    app.extensions["session_service"] = SessionService(storage)

    app.register_blueprint(views_bp)
    app.register_blueprint(api_bp)

    @app.context_processor
    def inject_defaults() -> dict[str, Any]:
        """Ensure catalog and default state are always safely available in templates."""
        from services.companions import get_catalog_payload
        from storage import default_state
        return {
            "catalog": get_catalog_payload(),
            "default_state": default_state(),
        }

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "").lower() in {"1", "true", "yes"}
    app.run(host="0.0.0.0", port=port, debug=debug)
