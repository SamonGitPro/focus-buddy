# Focus Buddy

**Live App:** [https://focus-buddy-jpnm.onrender.com/](https://focus-buddy-jpnm.onrender.com/)  
**GitHub Repository:** [https://github.com/SamonGitPro/focus-buddy](https://github.com/SamonGitPro/focus-buddy)

**Focus Buddy** is a cozy, game-inspired Python/Flask study companion designed to beat tab-switching distractions and turn deep-work sessions into a rewarding **Creature Expedition Express** journey.

---

## Key Gameplay Features

- **Focus Aura Accountability & Tab-Switch Refocus:** Focus Buddy monitors tab visibility (`visibilitychange`). Leaving the tab pauses your timer and triggers a welcoming Refocus Overlay showing your study goal and last scratchpad note—preserving **Focus Aura (0–100%)** within your companion's grace period while gently draining Aura on longer drifts.
- **Biome Station Expeditions:** Your Creature Expedition Express travels between 4 distinct, unlockable Biome Stations as you level up:
  - **Station 1 — Emerald Meadow (Level 1+):** Lush forest & wildflower Throw Arena.
  - **Station 2 — Frostpeak Tundra (Level 2+):** Snowy peaks, frosted pines & ice-crystal Throw Arena.
  - **Station 3 — Magma Caldera (Level 3+):** Glowing lava streams, obsidian rocks & ember Throw Arena.
  - **Station 4 — Starlight Nebula (Level 4+):** Floating cosmic crystals & aurora Throw Arena.
- **Bait Shop, Throw Sanctuary & Creature Dex:** Earn **XP** and **Focus Coins** from completed sessions to buy Crunchy Berries, Golden Apples, and Mystic Truffles, toss them in interactive Biome Arenas to catch all 8 unique companions (each with real Python-backed passive perks), and upgrade your cabin gear.
- **10s Demo Mode:** Click **⚡ 10s Demo** in the top HUD to test a full focus trip, rewards, level-ups, and bait throws in seconds.

---

## Tech Stack

- **Backend:** Python, Flask (`app.py`, `routes/`, `services/`), Gunicorn
- **Frontend:** Vanilla HTML5, CSS3 (60 FPS GPU-accelerated UI), JavaScript (Canvas 2D Biome Arenas & Web Audio synth SFX)
- **Persistence:** Lightweight JSON storage (`data.json`) with automatic starter-state initialization

---

## Run Locally

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
2. **Start the Flask server:**
   ```bash
   python app.py
   ```
3. **Open in browser:**
   Visit `http://127.0.0.1:5000` (or click **⚡ 10s Demo** to preview the full progression loop right away).

---

## Deploy on Render

- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `gunicorn app:app`
