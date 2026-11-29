"""Unit and integration tests for Focus Buddy Steps 1–4."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from app import create_app
from services.companions import BAIT_CATALOG, COMPANION_CATALOG, UPGRADE_CATALOG


class FocusBuddyTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.data_file = Path(self.temp_dir.name) / "data.json"
        self.app = create_app({"TESTING": True, "DATA_FILE": str(self.data_file)})
        self.client = self.app.test_client()

    def tearDown(self) -> None:
        self.temp_dir.cleanup()

    def test_catalog_has_baits_8_companions_and_upgrades(self) -> None:
        self.assertEqual(set(BAIT_CATALOG.keys()), {"berry", "apple", "truffle"})
        self.assertEqual(len(COMPANION_CATALOG), 8)
        self.assertEqual(set(UPGRADE_CATALOG.keys()), {"desk_lamp", "focus_journal", "aura_bell"})

    def test_index_renders_workspace_dex_upgrades_and_reset(self) -> None:
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        html = response.get_data(as_text=True)
        self.assertIn("Focus Buddy", html)
        self.assertIn("Shelly the Snail", html)
        self.assertIn("Sanctuary Upgrades", html)
        self.assertIn("Creature Dex", html)
        self.assertIn("Reset Progress", html)

        saved = json.loads(self.data_file.read_text(encoding="utf-8"))
        player = saved["player"]
        self.assertEqual(player["inventory"], {"berry": 1, "apple": 0, "truffle": 0})
        self.assertEqual(player["upgrades"], {"desk_lamp": 0, "focus_journal": 0, "aura_bell": 0})

    def test_all_8_companion_perks_and_perk_applied_notes(self) -> None:
        self.client.get("/api/state")
        state = json.loads(self.data_file.read_text(encoding="utf-8"))
        state["player"]["unlocked_companions"] = list(COMPANION_CATALOG.keys())
        self.data_file.write_text(json.dumps(state), encoding="utf-8")

        # 1. snail (+5% Coins)
        self.client.post("/api/equip-companion", json={"companion_id": "snail"})
        snail_res = self.client.post(
            "/api/complete-session",
            json={"goal": "Snail", "duration_seconds": 1500, "is_demo": False},
        ).get_json()
        self.assertEqual(snail_res["rewards"]["coins_earned"], 131)
        self.assertIn("Shelly the Snail", snail_res["perk_applied"])

        # 2. frog (+10% XP)
        self.client.post("/api/equip-companion", json={"companion_id": "frog"})
        frog_res = self.client.post(
            "/api/complete-session",
            json={"goal": "Frog", "duration_seconds": 600, "is_demo": False},
        ).get_json()
        self.assertEqual(frog_res["rewards"]["xp_earned"], 110)  # 100 * 1.10
        self.assertIn("Pip the Study Frog", frog_res["perk_applied"])

        # 3. hamster (+2s grace => 5s total, exposed via API)
        equip_ham = self.client.post("/api/equip-companion", json={"companion_id": "hamster"}).get_json()
        self.assertEqual(equip_ham["active_companion"]["grace_seconds"], 5)
        ham_res = self.client.post("/api/tab-return", json={"away_seconds": 4.5}).get_json()
        self.assertTrue(ham_res["grace_saved"])
        self.assertEqual(ham_res["grace_seconds"], 5)
        self.assertIn("Nibbles the Hamster", ham_res["perk_applied"])

        # 4. fox (+15% Coins & +10% XP)
        self.client.post("/api/equip-companion", json={"companion_id": "fox"})
        fox_res = self.client.post(
            "/api/complete-session",
            json={"goal": "Fox", "duration_seconds": 1200, "is_demo": False},
        ).get_json()
        self.assertEqual(fox_res["rewards"]["xp_earned"], 220)     # 200 * 1.10
        self.assertEqual(fox_res["rewards"]["coins_earned"], 115)  # 100 * 1.15
        self.assertIn("Rusty the Scholar Fox", fox_res["perk_applied"])

        # 5. owl (halves Aura loss: 8s away => 5s over => round(2.5) = 2 loss instead of 5)
        self.client.post("/api/equip-companion", json={"companion_id": "owl"})
        owl_res = self.client.post("/api/tab-return", json={"away_seconds": 8}).get_json()
        self.assertEqual(owl_res["aura_lost"], 2)
        self.assertEqual(owl_res["aura"], 98)
        self.assertIn("Professor Hoot", owl_res["perk_applied"])

        # 6. red_panda (+20% XP on 25+ min AND Demo Mode)
        self.client.post("/api/equip-companion", json={"companion_id": "red_panda"})
        panda_demo = self.client.post(
            "/api/complete-session",
            json={"goal": "Demo", "duration_seconds": 10, "is_demo": True},
        ).get_json()
        # 25 * 0.98 * 1.20 = 29.4 -> 29 XP (Aura restores 98 -> 100)
        self.assertEqual(panda_demo["rewards"]["xp_earned"], 29)
        self.assertIn("Mochi the Red Panda", panda_demo["perk_applied"])

        # 7. dragon (+30% Coins & +25% XP)
        self.client.post("/api/equip-companion", json={"companion_id": "dragon"})
        dragon_res = self.client.post(
            "/api/complete-session",
            json={"goal": "Dragon", "duration_seconds": 1200, "is_demo": False},
        ).get_json()
        self.assertEqual(dragon_res["rewards"]["xp_earned"], 250)     # 200 * 1.25
        self.assertEqual(dragon_res["rewards"]["coins_earned"], 130)  # 100 * 1.30
        self.assertIn("Ember the Study Dragon", dragon_res["perk_applied"])

        # 8. phoenix (prevents Aura from dropping below 50%)
        self.client.post("/api/equip-companion", json={"companion_id": "phoenix"})
        phoenix_res = self.client.post("/api/tab-return", json={"away_seconds": 500}).get_json()
        self.assertEqual(phoenix_res["aura"], 50)
        self.assertIn("50%", phoenix_res["perk_applied"])

    def test_sanctuary_upgrades_affect_rewards_and_cap_at_level_3(self) -> None:
        # Give player coins and drop Aura to 50 to test all 3 upgrades
        self.client.get("/api/state")
        state = json.loads(self.data_file.read_text(encoding="utf-8"))
        state["player"]["coins"] = 500
        state["player"]["aura"] = 50
        self.data_file.write_text(json.dumps(state), encoding="utf-8")

        # Upgrade Desk Lamp Lv 1 (+10% XP), Focus Journal Lv 1 (+10% Coins), Calm Aura Bell Lv 1 (+5 Aura)
        for uid in ("desk_lamp", "focus_journal", "aura_bell"):
            resp = self.client.post("/api/buy-upgrade", json={"upgrade_id": uid})
            self.assertEqual(resp.status_code, 200)
            self.assertEqual(resp.get_json()["new_level"], 1)

        # Complete 20-min session at 50% Aura with Shelly (+5% Coins):
        # Base XP=200 * 0.5 = 100, +10% lamp => 110 XP
        # Base Coins=100 * 0.5 = 50, +5% Shelly +10% journal (=1.15) => round(57.5) = 58 Coins
        # Aura restore: 50 + 20 + 5 = 75
        res = self.client.post(
            "/api/complete-session",
            json={"goal": "Upgrades Test", "duration_seconds": 1200, "is_demo": False},
        ).get_json()
        self.assertEqual(res["rewards"]["xp_earned"], 110)
        self.assertEqual(res["rewards"]["coins_earned"], 58)
        self.assertEqual(res["rewards"]["aura_restored"], 25)
        self.assertEqual(res["state"]["player"]["aura"], 75)

        # Max out Desk Lamp to Lv 3, then 4th purchase fails
        self.client.post("/api/buy-upgrade", json={"upgrade_id": "desk_lamp"})  # Lv 2 (50c)
        self.client.post("/api/buy-upgrade", json={"upgrade_id": "desk_lamp"})  # Lv 3 (100c)
        over_max = self.client.post("/api/buy-upgrade", json={"upgrade_id": "desk_lamp"})
        self.assertEqual(over_max.status_code, 400)

    def test_buy_throw_bait_and_reset_progress(self) -> None:
        # Complete 25m session -> Lv 2, 131 Coins
        self.client.post(
            "/api/complete-session",
            json={"goal": "Study", "duration_seconds": 1500, "is_demo": False},
        )
        buy_res = self.client.post("/api/buy-bait", json={"bait_id": "apple"})
        self.assertEqual(buy_res.status_code, 200)

        throw_res = self.client.post("/api/throw-bait", json={"bait_id": "apple"})
        self.assertEqual(throw_res.status_code, 200)

        # Reset progress wipes back to fresh Lv 1 state
        reset_res = self.client.post("/api/reset-progress")
        self.assertEqual(reset_res.status_code, 200)
        fresh = reset_res.get_json()["state"]
        self.assertEqual(fresh["stats"]["sessions_completed"], 0)
        self.assertEqual(fresh["player"]["level"], 1)
        self.assertEqual(fresh["player"]["coins"], 0)
        self.assertEqual(fresh["player"]["aura"], 100)
        self.assertEqual(fresh["player"]["unlocked_companions"], ["snail"])
        self.assertEqual(fresh["player"]["inventory"], {"berry": 1, "apple": 0, "truffle": 0})
        self.assertEqual(fresh["player"]["upgrades"], {"desk_lamp": 0, "focus_journal": 0, "aura_bell": 0})


if __name__ == "__main__":
    unittest.main()
