# Focus Buddy

**Focus Buddy** is a cozy, distraction-free Python/Flask study workspace paired with a **tab-switch refocus engine** and an **idle companion sanctuary**.

### How Focus Buddy Solves Tab-Switching Distraction

Students often lose momentum the moment they drift to another browser tab and forget what sub-step they were working on. Focus Buddy solves this with a gentle, zero-guilt refocus loop:

1. **Context Anchoring:** Before and during studying, you set a **Study Goal** and jot down your current sub-step in **Quick Scratchpad / Where I Left Off** (auto-saved to `data.json`).
2. **Instant Tab-Switch Detection:** Using the browser `visibilitychange` event, Focus Buddy automatically pauses your timer the moment you leave the tab or minimize the window.
3. **Welcoming Refocus Overlay & Aura Stakes:** As soon as you return, a Refocus Modal greets you with how long you drifted away, your exact Study Goal, the last line from your scratchpad, and your active companion's message. Staying within the grace period (`3s` base) preserves your **Focus Aura** (`0–100%`), while longer drifts gently reduce Aura—giving you a real stake in staying locked in without punishing curiosity.
4. **Rewarding Progression Loop:** Completing sessions grants Aura-scaled **XP** and **Focus Coins**, levels you up automatically, restores Aura, and funds **Sanctuary Upgrades** and **Break-Time Bait** to collect all 8 study companions in the **Creature Dex**.

---

## Run Locally

1. **Clone the repository and enter the project folder:**
   ```bash
   cd focus-buddy
   ```

2. **Create and activate a virtual environment (recommended):**
   - **Windows (PowerShell):**
     ```powershell
     python -m venv .venv
     .\.venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux:**
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```

3. **Install dependencies and start the server:**
   ```bash
   pip install -r requirements.txt
   python app.py
   ```

4. **Open Focus Buddy:**
   Visit `http://127.0.0.1:5000` (use **10s Demo Mode** to test session completion and rewards quickly).

5. **Run unit tests:**
   ```bash
   python -m unittest discover -s tests -v
   ```

---

## Deploy on Render

Focus Buddy exposes `app` in `app.py` for Gunicorn and binds to `0.0.0.0:$PORT` with `debug=False` by default.

- **Environment:** `Python 3`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `gunicorn app:app`

> **Note:** If `data.json` is missing on a fresh server boot, `JsonStorage` in `storage.py` automatically creates it with the starter state (Level 1, 0 XP, 0 Coins, 100 Aura, Shelly the Snail, 1 Crunchy Berry, Level 0 upgrades). You can also use **Reset Progress** in the app footer before a live demo.

---

## What Is Stored in `data.json`

- `stats`: `minutes_studied`, `sessions_completed`
- `player`: `level`, `xp`, `xp_to_next_level`, `coins`, `aura`, `active_companion`, `unlocked_companions`, `inventory` (`berry`, `apple`, `truffle`), and `upgrades` (`desk_lamp`, `focus_journal`, `aura_bell`)
- `active_session`: `goal`, `duration_seconds`, `remaining_seconds`, `scratchpad`, `is_demo`, `status`, `updated_at`
- `completed_sessions`: completed session history with XP, Coins, and Aura snapshots
