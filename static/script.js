(() => {
  "use strict";

  if (window.__FOCUS_BUDDY_INITIALIZED__) return;
  window.__FOCUS_BUDDY_INITIALIZED__ = true;

  const DEFAULT_BAITS = [
    {
      id: "berry",
      name: "Crunchy Berry",
      emoji: "🫐",
      unlock_level: 1,
      cost: 10,
      description: "A sweet forest snack that attracts cozy study critters.",
      rarity_weights: { Common: 75, Rare: 20, Legendary: 5 },
    },
    {
      id: "apple",
      name: "Golden Apple",
      emoji: "🍎",
      unlock_level: 2,
      cost: 30,
      description: "Crisp orchard fruit prized by clever Rare scholars.",
      rarity_weights: { Common: 35, Rare: 50, Legendary: 15 },
    },
    {
      id: "truffle",
      name: "Mystic Truffle",
      emoji: "🍄",
      unlock_level: 3,
      cost: 75,
      description: "Rare starlit delicacy that lures Legendary companions.",
      rarity_weights: { Common: 10, Rare: 45, Legendary: 45 },
    },
  ];

  const DEFAULT_COMPANIONS = [
    {
      id: "snail",
      name: "Shelly the Snail",
      rarity: "Starter",
      tier: "Common",
      emoji: "🐌",
      perk_text: "+5% Focus Coins on completed sessions",
      catch_hint: "Starter companion — already in your sanctuary!",
      grace_seconds: 3,
    },
    {
      id: "frog",
      name: "Pip the Study Frog",
      rarity: "Common",
      tier: "Common",
      emoji: "🐸",
      perk_text: "+10% XP on completed sessions",
      catch_hint: "Try Crunchy Berries in the Throw Zone.",
      grace_seconds: 3,
    },
    {
      id: "hamster",
      name: "Nibbles the Hamster",
      rarity: "Common",
      tier: "Common",
      emoji: "🐹",
      perk_text: "+2s Tab-Switch Grace Period",
      catch_hint: "Try Crunchy Berries in the Throw Zone.",
      grace_seconds: 5,
    },
    {
      id: "fox",
      name: "Rusty the Scholar Fox",
      rarity: "Rare",
      tier: "Rare",
      emoji: "🦊",
      perk_text: "+15% Focus Coins & +10% XP on completed sessions",
      catch_hint: "Try Golden Apples or Mystic Truffles.",
      grace_seconds: 3,
    },
    {
      id: "owl",
      name: "Professor Hoot",
      rarity: "Rare",
      tier: "Rare",
      emoji: "🦉",
      perk_text: "Cuts Aura loss from tab-switches in half (50% reduction)",
      catch_hint: "Try Golden Apples or Mystic Truffles.",
      grace_seconds: 3,
    },
    {
      id: "red_panda",
      name: "Mochi the Red Panda",
      rarity: "Rare",
      tier: "Rare",
      emoji: "🐼",
      perk_text: "+20% XP on 25+ min sessions (and Demo Mode)",
      catch_hint: "Try Golden Apples or Mystic Truffles.",
      grace_seconds: 3,
    },
    {
      id: "dragon",
      name: "Ember the Study Dragon",
      rarity: "Legendary",
      tier: "Legendary",
      emoji: "🐉",
      perk_text: "+30% Focus Coins & +25% XP on completed sessions",
      catch_hint: "Try Mystic Truffles for 45% Legendary odds!",
      grace_seconds: 3,
    },
    {
      id: "phoenix",
      name: "Sol the Focus Phoenix",
      rarity: "Legendary",
      tier: "Legendary",
      emoji: "🔥",
      perk_text: "Protects Focus Aura from dropping below 50%",
      catch_hint: "Try Mystic Truffles for 45% Legendary odds!",
      grace_seconds: 3,
    },
  ];

  const DEFAULT_UPGRADES_LIST = [
    {
      id: "desk_lamp",
      name: "Cozy Desk Lamp",
      emoji: "🪔",
      max_level: 3,
      costs: [20, 50, 100],
      perk_text: "+10% XP per level on completed sessions",
    },
    {
      id: "focus_journal",
      name: "Focus Journal",
      emoji: "📓",
      max_level: 3,
      costs: [20, 50, 100],
      perk_text: "+10% Focus Coins per level on completed sessions",
    },
    {
      id: "aura_bell",
      name: "Calm Aura Bell",
      emoji: "🔔",
      max_level: 3,
      costs: [20, 50, 100],
      perk_text: "+5 extra Aura restored on completed sessions per level",
    },
  ];

  const initialStateEl = document.getElementById("initial-state-data");
  let initialState = {};
  try {
    initialState = initialStateEl && initialStateEl.textContent.trim() ? JSON.parse(initialStateEl.textContent) : {};
  } catch (_e) {
    initialState = {};
  }

  const catalogEl = document.getElementById("catalog-data");
  let catalog = { baits: [], companions: [], upgrades: [] };
  try {
    catalog = catalogEl && catalogEl.textContent.trim() ? JSON.parse(catalogEl.textContent) : {};
  } catch (_e) {
    catalog = {};
  }

  if (!Array.isArray(catalog.baits) || catalog.baits.length === 0) {
    catalog.baits = DEFAULT_BAITS;
  }
  if (!Array.isArray(catalog.companions) || catalog.companions.length === 0) {
    catalog.companions = DEFAULT_COMPANIONS;
  }
  if (!Array.isArray(catalog.upgrades) || catalog.upgrades.length === 0) {
    catalog.upgrades = DEFAULT_UPGRADES_LIST;
  }

  // DOM references
  const goalInput = document.getElementById("study-goal-input");
  const scratchpadInput = document.getElementById("scratchpad-input");
  const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
  const durationLockHint = document.getElementById("duration-lock-hint");

  const timerDisplay = document.getElementById("timer-display");
  const timerSubtext = document.getElementById("timer-subtext");
  const progressCircle = document.getElementById("timer-progress-circle");
  const statusBadge = document.getElementById("session-status-badge");
  const startPauseBtn = document.getElementById("start-pause-btn");
  const resetBtn = document.getElementById("reset-btn");

  const statSessions = document.getElementById("stat-sessions");
  const statMinutes = document.getElementById("stat-minutes");
  const saveIndicator = document.getElementById("save-indicator");
  const saveStatusText = document.getElementById("save-status-text");
  const soundToggleBtn = document.getElementById("sound-toggle-btn");
  const soundToggleIcon = document.getElementById("sound-toggle-icon");
  const soundToggleLabel = document.getElementById("sound-toggle-label");
  const lastLineText = document.getElementById("last-line-text");

  // Player & Companion HUD references
  const celebrationBurstLayer = document.getElementById("celebration-burst-layer");
  const floatingRewardsLayer = document.getElementById("floating-rewards-layer");
  const playerLevelEl = document.getElementById("player-level");
  const playerXpText = document.getElementById("player-xp-text");
  const playerXpBarWrap = document.getElementById("player-xp-bar-wrap");
  const playerXpFill = document.getElementById("player-xp-fill");
  const playerCoinsEl = document.getElementById("player-coins");
  const streakPill = document.getElementById("streak-pill");
  const streakValueEl = document.getElementById("streak-value");

  const companionCard = document.getElementById("companion-card");
  const companionAvatarWrap = document.getElementById("companion-avatar-wrap");
  const companionSpriteSlot = document.getElementById("companion-sprite-slot");
  const companionSpeechBubble = document.getElementById("companion-speech-bubble");
  const companionSpeechHeart = document.getElementById("companion-speech-heart");
  const companionSpeechText = document.getElementById("companion-speech-text");
  const companionName = document.getElementById("companion-name");
  const companionRarity = document.getElementById("companion-rarity");
  const companionPerk = document.getElementById("companion-perk");
  const auraMoodPill = document.getElementById("aura-mood-pill");
  const auraValueEl = document.getElementById("aura-value");
  const auraBarWrap = document.getElementById("aura-bar-wrap");
  const auraFill = document.getElementById("aura-fill");
  const auraHintEl = document.getElementById("aura-hint");

  // Completion banner references
  const completionBanner = document.getElementById("completion-banner");
  const levelupBadge = document.getElementById("levelup-badge");
  const completionHeading = document.getElementById("completion-heading");
  const completionMeta = document.getElementById("completion-meta");
  const completionPerkNote = document.getElementById("completion-perk-note");
  const rewardXpChip = document.getElementById("reward-xp");
  const rewardCoinsChip = document.getElementById("reward-coins");
  const rewardAuraChip = document.getElementById("reward-aura");
  const gotoThrowZoneBtn = document.getElementById("goto-throw-zone-btn");
  const newSessionBtn = document.getElementById("new-session-btn");

  const playerXpPctEl = document.getElementById("player-xp-pct");
  const hudDemoBtn = document.getElementById("hud-demo-btn");
  const completeNowBtn = document.getElementById("complete-now-btn");
  const scratchpadToggleBtn = document.getElementById("scratchpad-toggle-btn");
  const scratchpadDrawer = document.getElementById("scratchpad-drawer");
  const journeyProgressFill = document.getElementById("journey-progress-fill");
  const journeyTrainIcon = document.getElementById("journey-train-icon");
  const journeyPctLabel = document.getElementById("journey-pct-label");
  const currentStationTag = document.getElementById("current-station-tag");
  const trainSceneryCanvas = document.getElementById("train-scenery-canvas");

  // Level-up overlay references
  const levelupOverlay = document.getElementById("levelup-overlay");
  const levelupOverlayLevel = document.getElementById("levelup-overlay-level");
  const levelupOverlayPerk = document.getElementById("levelup-overlay-perk");
  const levelupOverlayClose = document.getElementById("levelup-overlay-close");

  // View tab & Shop / Upgrades / Dex references
  const tabThrowBtn = document.getElementById("tab-throw-btn");
  const tabShopBtn = document.getElementById("tab-shop-btn");
  const tabDexBtn = document.getElementById("tab-dex-btn");
  const tabUpgradesBtn = document.getElementById("tab-upgrades-btn");
  const hubPaneThrow = document.getElementById("hub-pane-throw");
  const hubPaneShop = document.getElementById("hub-pane-shop");
  const hubPaneDex = document.getElementById("hub-pane-dex");
  const hubPaneUpgrades = document.getElementById("hub-pane-upgrades");
  const totalBaitBadge = document.getElementById("total-bait-badge");
  const dexTabCount = document.getElementById("dex-tab-count");
  const shopCoinsBadge = document.getElementById("shop-coins-badge");
  const shopFeedback = document.getElementById("shop-feedback");
  const baitShopList = document.getElementById("bait-shop-list");
  const upgradesList = document.getElementById("upgrades-list");
  const collectionCountBadge = document.getElementById("collection-count-badge");
  const throwLockBanner = document.getElementById("throw-lock-banner");
  const meadowCanvas = document.getElementById("meadow-canvas");
  const meadowLockOverlay = document.getElementById("meadow-lock-overlay");
  const meadowCaption = document.getElementById("meadow-caption");
  const biomeSelectorRow = document.getElementById("biome-selector-row");
  const baitSelectorRow = document.getElementById("bait-selector-row");
  const throwBaitBtn = document.getElementById("throw-bait-btn");
  const catchRevealCard = document.getElementById("catch-reveal-card");
  const catchStatusPill = document.getElementById("catch-status-pill");
  const catchRarityPill = document.getElementById("catch-rarity-pill");
  const catchSpriteSlot = document.getElementById("catch-sprite-slot");
  const catchName = document.getElementById("catch-name");
  const catchPerk = document.getElementById("catch-perk");
  const catchBonus = document.getElementById("catch-bonus");
  const equipCaughtBtn = document.getElementById("equip-caught-btn");
  const dexCountBadge = document.getElementById("dex-count-badge");
  const creatureDexGrid = document.getElementById("creature-dex-grid");

  // Reset controls
  const resetProgressTrigger = document.getElementById("reset-progress-trigger");
  const resetConfirmBar = document.getElementById("reset-confirm-bar");
  const confirmResetBtn = document.getElementById("confirm-reset-btn");
  const cancelResetBtn = document.getElementById("cancel-reset-btn");

  // Refocus modal references
  const refocusModal = document.getElementById("refocus-modal");
  const refocusAuraPill = document.getElementById("refocus-aura-pill");
  const awayDurationText = document.getElementById("away-duration-text");
  const refocusCompanionSprite = document.getElementById("refocus-companion-sprite");
  const refocusCompanionMessage = document.getElementById("refocus-companion-message");
  const refocusPerkNote = document.getElementById("refocus-perk-note");
  const refocusGoalText = document.getElementById("refocus-goal-text");
  const refocusNoteText = document.getElementById("refocus-note-text");
  const resumeFocusBtn = document.getElementById("resume-focus-btn");

  const RING_RADIUS = 25;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  progressCircle.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;

  // Client workspace state (synced to Flask / data.json)
  const active = initialState.active_session || {};
  const defaultPlayer = {
    level: 1,
    xp: 0,
    xp_to_next_level: 100,
    coins: 0,
    aura: 100,
    unlocked_companions: ["snail"],
    inventory: { berry: 1, apple: 0, truffle: 0 },
    upgrades: { desk_lamp: 0, focus_journal: 0, aura_bell: 0 },
    active_companion: {
      id: "snail",
      name: "Shelly the Snail",
      rarity: "Starter",
      emoji: "🐌",
      perk_text: "+5% Focus Coins on completed sessions",
      grace_seconds: catalog.base_grace_seconds || 3,
    },
  };

  const state = {
    goal: active.goal || "",
    durationSeconds: Number(active.duration_seconds) > 0 ? Number(active.duration_seconds) : 1500,
    remainingSeconds:
      typeof active.remaining_seconds === "number" && active.remaining_seconds >= 0
        ? active.remaining_seconds
        : 1500,
    scratchpad: active.scratchpad || "",
    isDemo: Boolean(active.is_demo),
    // Never auto-start ticking on page refresh; restore as paused if it was running
    status: active.status === "running" ? "paused" : active.status || "idle",
    awaySinceMs: null,
    isStartled: false,
    selectedBaitId: "berry",
    selectedBiomeId: null,
    isThrowing: false,
    lastCaughtId: null,
    player: {
      ...defaultPlayer,
      ...(initialState.player || {}),
      inventory: {
        ...defaultPlayer.inventory,
        ...((initialState.player && initialState.player.inventory) || {}),
      },
      upgrades: {
        ...defaultPlayer.upgrades,
        ...((initialState.player && initialState.player.upgrades) || {}),
      },
      active_companion: {
        ...defaultPlayer.active_companion,
        ...((initialState.player && initialState.player.active_companion) || {}),
      },
      unlocked_companions:
        Array.isArray(initialState.player && initialState.player.unlocked_companions) &&
        initialState.player.unlocked_companions.length > 0
          ? initialState.player.unlocked_companions
          : ["snail"],
    },
  };

  if (!state.player.inventory.berry || state.player.inventory.berry < 1) {
    state.player.inventory.berry = 1;
  }

  if (state.status === "completed" && state.remainingSeconds === 0) {
    state.remainingSeconds = state.durationSeconds;
    state.status = "idle";
  }

  goalInput.value = state.goal;
  scratchpadInput.value = state.scratchpad;

  let tickIntervalId = null;
  let saveDebounceId = null;
  let secondsSinceLastSync = 0;

  function formatTime(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function formatAwayDuration(seconds) {
    const safe = Math.max(1, Math.round(seconds));
    if (safe < 60) {
      return `${safe} ${safe === 1 ? "second" : "seconds"}`;
    }
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    const minLabel = `${mins} ${mins === 1 ? "minute" : "minutes"}`;
    if (secs === 0) {
      return minLabel;
    }
    return `${minLabel} ${secs} ${secs === 1 ? "second" : "seconds"}`;
  }

  function getLastScratchpadLine() {
    const lines = scratchpadInput.value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    return lines.length > 0 ? lines[lines.length - 1] : "";
  }

  function setSaveStatus(mode, text) {
    saveIndicator.classList.remove("is-saving", "is-error");
    if (mode === "saving") saveIndicator.classList.add("is-saving");
    if (mode === "error") saveIndicator.classList.add("is-error");
    saveStatusText.textContent = text;
  }

  function buildSessionPayload() {
    return {
      goal: goalInput.value,
      duration_seconds: state.durationSeconds,
      remaining_seconds: state.remainingSeconds,
      scratchpad: scratchpadInput.value,
      is_demo: state.isDemo,
      status: state.status,
    };
  }

  async function persistSession({ useBeacon = false } = {}) {
    const payload = buildSessionPayload();

    if (useBeacon && navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      navigator.sendBeacon("/api/session/save", blob);
      return;
    }

    setSaveStatus("saving", "Saving...");
    try {
      const response = await fetch("/api/session/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: useBeacon,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      setSaveStatus("saved", "Saved to data.json");
    } catch (_err) {
      setSaveStatus("error", "Save failed");
    }
  }

  function scheduleSave() {
    setSaveStatus("saving", "Unsaved...");
    clearTimeout(saveDebounceId);
    saveDebounceId = setTimeout(() => {
      persistSession();
    }, 350);
  }

  const COMPANION_LORE_TIPS = {
    snail: [
      "Slow and steady wins the exam. One clean note at a time!",
      "Shelly's shell carries 100 tiny sticky notes of wisdom.",
      "Protect your Focus Aura—steady steps beat frantic cramming!",
    ],
    frog: [
      "Ribbit! Take a deep breath and leap into your next sub-task.",
      "Pip learned calculus by hopping between lilypad flashcards.",
      "One focused sprint now means guilt-free break time later!",
    ],
    hamster: [
      "Nibbles keeps spare Focus Coins tucked in his cheeks for luck!",
      "Small consistent bursts build unstoppable study momentum.",
      "Need a quick sip of water? Nibbles guards your grace period!",
    ],
    fox: [
      "Rusty says: teach a concept out loud to master it twice as fast!",
      "Sharp mind, cozy paws—you've got this chapter handled.",
      "Break big problems into tiny fox-sized tracks in your scratchpad.",
    ],
    owl: [
      "Professor Hoot reminds you: true mastery comes from calm recall.",
      "Stay anchored in this tab—your future self will thank you!",
      "Hoot! Even a 15-minute deep dive beats an hour of tab-hopping.",
    ],
    red_panda: [
      "Mochi thrives on 25-minute deep-work blocks. Keep the rhythm!",
      "Cozy desk, warm tea, locked-in focus—that's the Mochi way.",
      "Write down your very next micro-step before you pause!",
    ],
    dragon: [
      "Ember's golden flame burns brightest when you stay locked in!",
      "Turn tough problem sets into ash—one focused minute at a time.",
      "Legendary scholars aren't born; they stack uninterrupted streaks!",
    ],
    phoenix: [
      "Sol's feathers glow with eternal Focus Aura. Rise above distractions!",
      "Even if your focus flickers, you can always reignite right here.",
      "Keep your streak blazing—every completed session feeds your sanctuary!",
    ],
  };

  let focusStreak = Number(localStorage.getItem("focus_buddy_streak") || 0);
  if (!Number.isFinite(focusStreak) || focusStreak < 0) focusStreak = 0;

  let speechHideTimerId = null;
  let petAnimTimerId = null;

  function updateStreak(nextStreak) {
    focusStreak = Math.max(0, nextStreak);
    localStorage.setItem("focus_buddy_streak", String(focusStreak));
    if (streakValueEl) {
      streakValueEl.textContent = `${focusStreak}x`;
    }
    if (streakPill) {
      streakPill.dataset.active = focusStreak > 0 ? "true" : "false";
    }
  }

  function spawnCelebrationBurst(anchorEl, kind = "levelup") {
    if (!celebrationBurstLayer) return;
    const shellRect = celebrationBurstLayer.getBoundingClientRect();
    const anchorRect = anchorEl ? anchorEl.getBoundingClientRect() : null;
    const originX = anchorRect
      ? anchorRect.left - shellRect.left + anchorRect.width / 2
      : shellRect.width / 2;
    const originY = anchorRect
      ? anchorRect.top - shellRect.top + anchorRect.height / 2
      : 140;

    const palette =
      kind === "unlock"
        ? ["#fbbf24", "#34d399", "#a855f7", "#fde047", "#60a5fa"]
        : ["#fbbf24", "#f59e0b", "#10b981", "#fde68a", "#ffffff"];

    for (let i = 0; i < 26; i += 1) {
      const p = document.createElement("span");
      p.className = "celebration-particle";
      const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
      const dist = 54 + Math.random() * 88;
      p.style.left = `${originX}px`;
      p.style.top = `${originY}px`;
      p.style.setProperty("--tx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      p.style.setProperty("--ty", `${(Math.sin(angle) * dist - 14).toFixed(1)}px`);
      p.style.setProperty("--rot", `${Math.round(Math.random() * 360)}deg`);
      p.style.setProperty("--color", palette[i % palette.length]);
      celebrationBurstLayer.appendChild(p);
      setTimeout(() => p.remove(), 950);
    }
  }

  function interactWithCompanion() {
    if (!companionAvatarWrap) return;
    const companion = (state.player && state.player.active_companion) || defaultPlayer.active_companion;
    const cid = companion.id || "snail";
    const lines = COMPANION_LORE_TIPS[cid] || COMPANION_LORE_TIPS.snail;
    const line = lines[Math.floor(Math.random() * lines.length)];
    const hearts = ["💛", "✨", "💚", "🌟"];

    companionAvatarWrap.classList.remove("is-petted");
    void companionAvatarWrap.offsetWidth;
    companionAvatarWrap.classList.add("is-petted");
    clearTimeout(petAnimTimerId);
    petAnimTimerId = setTimeout(() => {
      companionAvatarWrap.classList.remove("is-petted");
    }, 680);

    if (companionSpeechBubble && companionSpeechText && companionSpeechHeart) {
      companionSpeechHeart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      companionSpeechText.textContent = line;
      companionSpeechBubble.classList.remove("hidden");
      clearTimeout(speechHideTimerId);
      speechHideTimerId = setTimeout(() => {
        companionSpeechBubble.classList.add("hidden");
      }, 4200);
    }

    if (window.SoundFX && typeof window.SoundFX.playCompanionChime === "function") {
      window.SoundFX.playCompanionChime();
    }
    spawnFloatingReward("✨ AURA VIBES!", "aura", companionAvatarWrap);
  }

  function showLevelUpOverlay(newLevel) {
    if (!levelupOverlay) return;
    if (levelupOverlayLevel) {
      levelupOverlayLevel.textContent = `Level ${newLevel}`;
    }
    if (levelupOverlayPerk) {
      if (newLevel === 2) {
        levelupOverlayPerk.textContent = "Unlocked Golden Apple Bait (50% Rare, 15% Legendary) in Shop!";
      } else if (newLevel === 3) {
        levelupOverlayPerk.textContent = "Unlocked Mystic Truffle Bait (45% Rare, 45% Legendary) in Shop!";
      } else {
        levelupOverlayPerk.textContent = "Your Study Express grows stronger! Keep stacking focus streaks!";
      }
    }
    levelupOverlay.classList.remove("hidden");
    spawnCelebrationBurst(levelupOverlayLevel || playerLevelEl, "levelup");
    if (window.SoundFX) {
      window.SoundFX.playLevelUp();
    }
  }

  function getActiveBiome() {
    const stations = window.BIOME_STATIONS || [
      { id: "emerald_meadow", name: "Emerald Meadow", level: 1, icon: "🌿", desc: "Forest & meadow creatures" },
    ];
    const lv = Math.max(1, Number(state.player && state.player.level) || 1);
    const unlocked = stations.filter((s) => lv >= s.level);
    if (state.selectedBiomeId) {
      const picked = unlocked.find((s) => s.id === state.selectedBiomeId);
      if (picked) return picked;
    }
    return unlocked[unlocked.length - 1] || stations[0];
  }

  function renderPlayerHud() {
    const player = state.player || defaultPlayer;
    const companion = player.active_companion || defaultPlayer.active_companion;

    const level = Number(player.level) || 1;
    const xp = Number(player.xp) || 0;
    const xpTarget = Math.max(1, Number(player.xp_to_next_level) || 100);
    const xpPct = Math.max(0, Math.min(100, (xp / xpTarget) * 100));

    playerLevelEl.textContent = String(level);
    playerXpText.textContent = `${xp} / ${xpTarget}`;
    if (playerXpPctEl) {
      playerXpPctEl.textContent = `(${Math.round(xpPct)}%)`;
    }
    playerXpFill.style.width = `${xpPct.toFixed(1)}%`;
    playerXpBarWrap.setAttribute("aria-valuenow", String(Math.round(xpPct)));
    playerCoinsEl.textContent = String(player.coins ?? 0);
    if (streakValueEl) {
      const mult = (1 + focusStreak * 0.5).toFixed(1);
      streakValueEl.textContent = `${mult}x`;
    }
    if (streakPill) {
      streakPill.dataset.active = focusStreak > 0 ? "true" : "false";
    }

    const aura = Math.max(0, Math.min(100, Number(player.aura ?? 100)));
    let mood = "high";
    let moodLabel = "Cozy & Radiant";
    let auraZone = "high";
    if (aura < 40) {
      mood = "low";
      moodLabel = "Nervous & Sleepy";
      auraZone = "low";
    } else if (aura < 80) {
      mood = aura < 70 ? "medium" : "high";
      moodLabel = aura < 70 ? "A Little Shaken" : "Warm & Steady";
      auraZone = "mid";
    }

    document.body.dataset.auraZone = auraZone;
    companionCard.dataset.auraMood = mood;
    if (window.FocusSprites) {
      window.FocusSprites.renderCreature(companionSpriteSlot, companion.id || "snail");
    }
    if (companionSpriteSlot && companionSpriteSlot.children.length === 0) {
      companionSpriteSlot.textContent = companion.emoji || "🐌";
    }
    let animState = "idle";
    if (state.isStartled || aura < 40) {
      animState = "startled";
    } else if (state.status === "running") {
      animState = "studying";
    }
    companionAvatarWrap.dataset.state = animState;

    companionName.textContent = companion.name || "Shelly the Snail";
    companionRarity.textContent = companion.rarity || "Starter";
    companionPerk.textContent = `Perk: ${companion.perk_text || ""}`;
    auraMoodPill.textContent = moodLabel;
    auraValueEl.textContent = `${aura}%`;
    auraFill.style.width = `${aura}%`;
    auraBarWrap.setAttribute("aria-valuenow", String(aura));

    const graceSecs =
      companion.grace_seconds || catalog.base_grace_seconds || 3;
    auraHintEl.textContent =
      `Tab-switch grace period: ${graceSecs}s · Higher Focus Aura multiplies your XP & Coin rewards.`;

    const activeBiome = getActiveBiome();
    if (currentStationTag && activeBiome) {
      currentStationTag.textContent = `${activeBiome.icon} ${activeBiome.name}`;
    }

    renderShopAndThrowZone();
    renderCreatureDex();
  }

  function spawnFloatingReward(text, kind = "coins", anchorEl = null) {
    if (!floatingRewardsLayer) return;
    const pop = document.createElement("span");
    const cls = kind === "xp" ? "is-xp" : kind === "aura" ? "is-aura" : "is-coins";
    pop.className = `floating-reward-pop ${cls}`;
    pop.textContent = text;
    if (anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      pop.style.left = `${Math.round(rect.left + rect.width / 2 - 48)}px`;
      pop.style.top = `${Math.round(rect.top - 8)}px`;
    } else {
      pop.style.right = "28px";
      pop.style.top = "68px";
    }
    floatingRewardsLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 1450);
  }

  function syncSoundButton() {
    if (!soundToggleBtn || !window.SoundFX) return;
    const isOn = window.SoundFX.isEnabled();
    soundToggleBtn.setAttribute("aria-pressed", String(isOn));
    soundToggleBtn.classList.toggle("is-muted", !isOn);
    soundToggleIcon.textContent = isOn ? "🔊" : "🔇";
    soundToggleLabel.textContent = isOn ? "ON" : "OFF";
  }

  function showShopFeedback(message, isError = false) {
    shopFeedback.textContent = message;
    shopFeedback.classList.toggle("is-error", isError);
    shopFeedback.classList.remove("hidden");
  }

  function switchView(viewName) {
    const target = viewName === "study" ? "throw" : viewName;
    if (tabThrowBtn) tabThrowBtn.classList.toggle("active", target === "throw");
    if (tabShopBtn) tabShopBtn.classList.toggle("active", target === "shop");
    if (tabDexBtn) tabDexBtn.classList.toggle("active", target === "dex");
    if (tabUpgradesBtn) tabUpgradesBtn.classList.toggle("active", target === "upgrades");
    if (hubPaneThrow) hubPaneThrow.classList.toggle("hidden", target !== "throw");
    if (hubPaneShop) hubPaneShop.classList.toggle("hidden", target !== "shop");
    if (hubPaneDex) hubPaneDex.classList.toggle("hidden", target !== "dex");
    if (hubPaneUpgrades) hubPaneUpgrades.classList.toggle("hidden", target !== "upgrades");
    if (target === "throw" && meadowStage) {
      requestAnimationFrame(() => meadowStage._resize());
    }
  }

  async function handleBuyBait(baitId) {
    try {
      const response = await fetch("/api/buy-bait", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bait_id: baitId, quantity: 1 }),
      });
      const data = await response.json();
      if (!response.ok) {
        showShopFeedback(data.error || "Could not buy bait.", true);
        return;
      }
      if (data.state && data.state.player) {
        state.player = data.state.player;
      }
      state.selectedBaitId = baitId;
      showShopFeedback(`Bought 1 ${data.bait.emoji} ${data.bait.name} for ${data.coins_spent} Coins!`);
      renderPlayerHud();
    } catch (_err) {
      showShopFeedback("Network error while buying bait.", true);
    }
  }

  async function handleSetActiveCompanion(companionId) {
    try {
      const response = await fetch("/api/equip-companion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companion_id: companionId }),
      });
      const data = await response.json();
      if (!response.ok) {
        showShopFeedback(data.error || "Could not equip companion.", true);
        return;
      }
      if (data.state && data.state.player) {
        state.player = data.state.player;
      }
      renderPlayerHud();
      if (state.lastCaughtId === companionId) {
        equipCaughtBtn.textContent = "Active Companion ✓";
        equipCaughtBtn.disabled = true;
      }
    } catch (_err) {
      showShopFeedback("Network error while equipping companion.", true);
    }
  }

  async function handleBuyUpgrade(upgradeId) {
    try {
      const response = await fetch("/api/buy-upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upgrade_id: upgradeId }),
      });
      const data = await response.json();
      if (!response.ok) {
        showShopFeedback(data.error || "Could not purchase upgrade.", true);
        return;
      }
      if (data.state && data.state.player) {
        state.player = data.state.player;
      }
      showShopFeedback(
        `Upgraded ${data.upgrade.emoji} ${data.upgrade.name} to Lv. ${data.new_level}!`
      );
      renderPlayerHud();
    } catch (_err) {
      showShopFeedback("Network error while buying upgrade.", true);
    }
  }

  async function handleResetProgress() {
    try {
      const response = await fetch("/api/reset-progress", { method: "POST" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const fresh = data.state || {};
      stopTicker();
      state.goal = "";
      state.durationSeconds = 1500;
      state.remainingSeconds = 1500;
      state.scratchpad = "";
      state.isDemo = false;
      state.status = "idle";
      state.awaySinceMs = null;
      state.selectedBaitId = "berry";
      state.lastCaughtId = null;
      state.player = fresh.player || defaultPlayer;
      updateStreak(0);

      goalInput.value = "";
      scratchpadInput.value = "";
      statSessions.textContent = "0";
      statMinutes.textContent = "0";
      completionBanner.classList.add("hidden");
      catchRevealCard.classList.add("hidden");
      shopFeedback.classList.add("hidden");
      refocusModal.classList.add("hidden");
      resetConfirmBar.classList.add("hidden");
      resetProgressTrigger.classList.remove("hidden");
      switchView("study");
      render();
      setSaveStatus("saved", "Progress reset");
    } catch (_err) {
      setSaveStatus("error", "Reset failed");
    }
  }

  async function handleThrowBait(targetBushIdx = null) {
    if (state.status === "running" || state.isThrowing) return;
    const baits = catalog.baits || [];
    const selectedBait = baits.find((b) => b.id === state.selectedBaitId) || baits[0];
    if (!selectedBait) return;

    const inventory = state.player.inventory || {};
    if ((inventory[selectedBait.id] || 0) < 1) {
      showShopFeedback(`You are out of ${selectedBait.name}! Buy one in the Bait Shop.`, true);
      return;
    }

    state.isThrowing = true;
    catchRevealCard.classList.add("hidden");
    meadowCaption.textContent = `Tossing ${selectedBait.name} into the sanctuary bushes...`;
    renderShopAndThrowZone();

    try {
      const apiRequest = fetch("/api/throw-bait", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bait_id: selectedBait.id }),
      }).then(async (res) => ({ ok: res.ok, data: await res.json() }));

      let result;
      if (meadowStage) {
        result = await meadowStage.playThrowSequence(selectedBait.id, apiRequest, targetBushIdx);
      } else {
        result = await apiRequest;
      }

      if (!result || !result.ok) {
        const errMsg = (result && result.data && result.data.error) || "Could not throw bait right now.";
        meadowCaption.textContent = errMsg;
        showShopFeedback(errMsg, true);
        return;
      }

      const payload = result.data;
      if (payload.state && payload.state.player) {
        state.player = payload.state.player;
      }

      const caught = payload.caught_companion;
      state.lastCaughtId = caught.id;
      meadowCaption.textContent = `A wild ${caught.name} hopped out of the bushes!`;

      if ((payload.rarity || caught.rarity) === "Legendary") {
        document.body.classList.remove("legendary-shake");
        void document.body.offsetWidth;
        document.body.classList.add("legendary-shake");
        setTimeout(() => document.body.classList.remove("legendary-shake"), 650);
      }

      catchRevealCard.dataset.rarity = payload.rarity || "Common";
      catchStatusPill.textContent = payload.is_duplicate ? "ALREADY OWNED" : "NEW DISCOVERY!";
      catchRarityPill.textContent = payload.rarity || caught.rarity;
      if (window.FocusSprites) {
        window.FocusSprites.renderCreature(catchSpriteSlot, caught.id);
      }
      if (!catchSpriteSlot.firstElementChild) {
        catchSpriteSlot.textContent = caught.emoji || "🐾";
      }
      catchName.textContent = caught.name;
      catchPerk.textContent = `Perk: ${caught.perk_text}`;

      if (payload.is_duplicate && payload.duplicate_bonus) {
        const dup = payload.duplicate_bonus;
        const lvText = dup.leveled_up ? ` · Level Up to Lv. ${dup.level_after}!` : "";
        catchBonus.textContent = `Duplicate Bonus: +${dup.xp} XP & +${dup.coins} Focus Coins${lvText}`;
        catchBonus.classList.remove("hidden");
        spawnFloatingReward(`+${dup.xp} XP`, "xp");
        spawnFloatingReward(`+${dup.coins} Coins`, "coins");
        if (dup.leveled_up) {
          showLevelUpOverlay(dup.level_after);
        }
      } else {
        catchBonus.classList.add("hidden");
        spawnCelebrationBurst(catchRevealCard, "unlock");
      }

      const isAlreadyEquipped =
        state.player.active_companion && state.player.active_companion.id === caught.id;
      equipCaughtBtn.textContent = isAlreadyEquipped
        ? "Active Companion ✓"
        : "Set as Active Companion";
      equipCaughtBtn.disabled = isAlreadyEquipped;
      catchRevealCard.classList.remove("hidden");
    } catch (_err) {
      meadowCaption.textContent = "Something rustled away—please try again.";
    } finally {
      state.isThrowing = false;
      renderPlayerHud();
    }
  }

  function renderShopAndThrowZone() {
    if (!baitShopList || !baitSelectorRow || !upgradesList) return;

    const player = state.player || defaultPlayer;
    const inventory = player.inventory || {};
    const upgrades = player.upgrades || {};
    const unlocked = new Set(player.unlocked_companions || ["snail"]);
    const level = Number(player.level) || 1;
    const coins = Number(player.coins) || 0;
    const baits = catalog.baits || [];
    const companions = catalog.companions || [];
    const upgradeDefs = catalog.upgrades || [];

    const totalBait = baits.reduce((sum, b) => sum + Number(inventory[b.id] || 0), 0);
    totalBaitBadge.textContent = String(totalBait);
    shopCoinsBadge.textContent = `${coins} Coins`;
    collectionCountBadge.textContent = `${unlocked.size} / ${companions.length} Unlocked`;

    // Render Biome Station Selector
    if (biomeSelectorRow) {
      const stations = window.BIOME_STATIONS || [];
      const activeBiome = getActiveBiome();
      biomeSelectorRow.replaceChildren();
      stations.forEach((station) => {
        const isUnlocked = level >= station.level;
        const isActive = activeBiome && activeBiome.id === station.id;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `biome-select-btn${isActive ? " active" : ""}${!isUnlocked ? " is-locked" : ""}`;
        btn.disabled = !isUnlocked;
        btn.title = isUnlocked
          ? `${station.name} — ${station.desc}`
          : `Unlocks at Level ${station.level}`;
        btn.textContent = isUnlocked
          ? `${station.icon} ${station.name}`
          : `🔒 Lv.${station.level} ${station.name.split(" ")[0]}`;
        btn.addEventListener("click", () => {
          if (!isUnlocked) return;
          if (window.SoundFX) window.SoundFX.playClick();
          state.selectedBiomeId = station.id;
          if (meadowCaption) {
            meadowCaption.textContent = `${station.icon} ${station.name}: ${station.desc}. Click a spot to launch bait!`;
          }
          renderPlayerHud();
        });
        biomeSelectorRow.appendChild(btn);
      });
    }

    // Render Bait Shop
    baitShopList.replaceChildren();
    baits.forEach((bait) => {
      const owned = Number(inventory[bait.id] || 0);
      const isLevelLocked = level < bait.unlock_level;
      const canAfford = coins >= bait.cost;

      const card = document.createElement("div");
      card.className = `bait-item${isLevelLocked ? " is-locked" : ""}`;

      const top = document.createElement("div");
      top.className = "bait-item-top";

      const ident = document.createElement("div");
      ident.className = "bait-identity";
      const baitIconWrap = document.createElement("div");
      baitIconWrap.className = "bait-svg-slot";
      if (window.FocusSprites) {
        window.FocusSprites.renderBait(baitIconWrap, bait.id);
      }
      if (!baitIconWrap.firstElementChild) {
        baitIconWrap.textContent = bait.emoji || "🫐";
      }
      const textWrap = document.createElement("div");
      const nameEl = document.createElement("h3");
      nameEl.className = "bait-name";
      nameEl.textContent = bait.name;
      const descEl = document.createElement("p");
      descEl.className = "bait-desc";
      descEl.textContent = bait.description;
      textWrap.append(nameEl, descEl);
      ident.append(baitIconWrap, textWrap);

      const ownedPill = document.createElement("span");
      ownedPill.className = "bait-owned-pill";
      ownedPill.textContent = `Owned: ${owned}`;
      top.append(ident, ownedPill);

      const oddsRow = document.createElement("div");
      oddsRow.className = "bait-odds-row";
      [
        ["Common", "is-common"],
        ["Rare", "is-rare"],
        ["Legendary", "is-legendary"],
      ].forEach(([tier, cls]) => {
        const chip = document.createElement("span");
        chip.className = `odds-chip ${cls}`;
        chip.textContent = `${bait.rarity_weights[tier]}% ${tier}`;
        oddsRow.appendChild(chip);
      });

      const footer = document.createElement("div");
      footer.className = "bait-item-footer";
      const unlockTag = document.createElement("span");
      unlockTag.className = "unlock-tag";
      unlockTag.textContent = isLevelLocked
        ? `Unlocks at Level ${bait.unlock_level}`
        : `Unlocked (Lv. ${bait.unlock_level}+)`;

      const buyBtn = document.createElement("button");
      buyBtn.type = "button";
      buyBtn.className = "btn btn-primary btn-sm";
      if (isLevelLocked) {
        buyBtn.disabled = true;
        buyBtn.textContent = `Locked (Lv. ${bait.unlock_level})`;
      } else if (!canAfford) {
        buyBtn.disabled = true;
        buyBtn.textContent = `Need ${bait.cost} Coins`;
      } else {
        buyBtn.textContent = `Buy · ${bait.cost} 🪙`;
        buyBtn.addEventListener("click", () => handleBuyBait(bait.id));
      }

      footer.append(unlockTag, buyBtn);
      card.append(top, oddsRow, footer);
      baitShopList.appendChild(card);
    });

    // Render Bait Selector & Anti-Distraction Throw controls
    baitSelectorRow.replaceChildren();
    baits.forEach((bait) => {
      const owned = Number(inventory[bait.id] || 0);
      const selBtn = document.createElement("button");
      selBtn.type = "button";
      selBtn.className = `bait-select-btn${state.selectedBaitId === bait.id ? " active" : ""}`;
      const miniIcon = document.createElement("span");
      miniIcon.className = "bait-mini-svg";
      if (window.FocusSprites) {
        window.FocusSprites.renderBait(miniIcon, bait.id);
      }
      if (!miniIcon.firstElementChild) {
        miniIcon.textContent = bait.emoji || "🫐";
      }
      const labelSpan = document.createElement("span");
      labelSpan.textContent = ` ${bait.name} (${owned})`;
      selBtn.append(miniIcon, labelSpan);
      selBtn.addEventListener("click", () => {
        if (window.SoundFX) window.SoundFX.playClick();
        state.selectedBaitId = bait.id;
        renderShopAndThrowZone();
      });
      baitSelectorRow.appendChild(selBtn);
    });

    const activeBait = baits.find((b) => b.id === state.selectedBaitId) || baits[0];
    const activeBaitOwned = activeBait ? Number(inventory[activeBait.id] || 0) : 0;
    const isRunning = state.status === "running";

    throwLockBanner.classList.toggle("hidden", !isRunning);
    if (meadowLockOverlay) {
      meadowLockOverlay.classList.toggle("hidden", !isRunning);
    }
    if (isRunning) {
      throwBaitBtn.disabled = true;
      throwBaitBtn.textContent = "Locked During Active Focus Session";
    } else if (state.isThrowing) {
      throwBaitBtn.disabled = true;
      throwBaitBtn.textContent = "Tossing...";
    } else if (!activeBait || activeBaitOwned < 1) {
      throwBaitBtn.disabled = true;
      throwBaitBtn.textContent = activeBait
        ? `No ${activeBait.name} Left — Buy in Shop`
        : "No Bait Selected";
    } else {
      throwBaitBtn.disabled = false;
      throwBaitBtn.textContent = `Throw ${activeBait.name}`;
    }

    // Render Sanctuary Upgrades
    upgradesList.replaceChildren();
    upgradeDefs.forEach((upg) => {
      const currLv = Number(upgrades[upg.id] || 0);
      const maxLv = Number(upg.max_level) || 3;
      const isMax = currLv >= maxLv;
      const nextCost = isMax ? 0 : Number(upg.costs[currLv]);
      const canAfford = coins >= nextCost;

      const row = document.createElement("div");
      row.className = "upgrade-item";

      const left = document.createElement("div");
      left.className = "upgrade-left";
      const emoji = document.createElement("span");
      emoji.className = "upgrade-emoji";
      emoji.textContent = upg.emoji;

      const info = document.createElement("div");
      const titleRow = document.createElement("div");
      titleRow.className = "upgrade-title-row";
      const nm = document.createElement("h3");
      nm.className = "upgrade-name";
      nm.textContent = upg.name;
      const lvPill = document.createElement("span");
      lvPill.className = "upgrade-level-pill";
      lvPill.textContent = `Lv. ${currLv}/${maxLv}`;
      titleRow.append(nm, lvPill);

      const perk = document.createElement("p");
      perk.className = "upgrade-perk";
      perk.textContent = upg.perk_text;
      info.append(titleRow, perk);
      left.append(emoji, info);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn-sm ${isMax ? "btn-secondary" : "btn-primary"}`;
      if (isMax) {
        btn.disabled = true;
        btn.textContent = "Maxed";
      } else if (!canAfford) {
        btn.disabled = true;
        btn.textContent = `${nextCost} 🪙`;
      } else {
        btn.textContent = `Upgrade · ${nextCost} 🪙`;
        btn.addEventListener("click", () => handleBuyUpgrade(upg.id));
      }

      row.append(left, btn);
      upgradesList.appendChild(row);
    });
  }

  function renderCreatureDex() {
    if (!creatureDexGrid) return;
    const player = state.player || defaultPlayer;
    const unlocked = new Set(player.unlocked_companions || ["snail"]);
    const activeId = (player.active_companion && player.active_companion.id) || "snail";
    const companions = catalog.companions || [];

    dexTabCount.textContent = `${unlocked.size}/${companions.length}`;
    dexCountBadge.textContent = `${unlocked.size} / ${companions.length} Unlocked`;

    creatureDexGrid.replaceChildren();
    companions.forEach((comp) => {
      const isUnlocked = unlocked.has(comp.id);
      const isEquipped = activeId === comp.id;

      const item = document.createElement("div");
      item.className = `dex-item${isUnlocked ? " is-unlocked" : " is-locked"}${isEquipped ? " is-active" : ""}`;
      item.dataset.tier = comp.tier || comp.rarity;

      const top = document.createElement("div");
      top.className = "dex-item-top";
      const avatar = document.createElement("div");
      avatar.className = "dex-avatar";
      if (window.FocusSprites) {
        window.FocusSprites.renderCreature(avatar, isUnlocked ? comp.id : "mystery");
      }
      if (!avatar.firstElementChild) {
        avatar.textContent = isUnlocked ? comp.emoji : "❓";
      }

      const rarBadge = document.createElement("span");
      rarBadge.className = "dex-rarity-badge";
      rarBadge.textContent = comp.rarity;
      top.append(avatar, rarBadge);

      const nm = document.createElement("h3");
      nm.className = "dex-name";
      nm.textContent = isUnlocked ? comp.name : "???";

      item.append(top, nm);

      if (isUnlocked) {
        const perk = document.createElement("p");
        perk.className = "dex-perk";
        perk.textContent = comp.perk_text;
        const equipBtn = document.createElement("button");
        equipBtn.type = "button";
        equipBtn.className = `btn btn-sm ${isEquipped ? "btn-secondary" : "btn-primary"}`;
        equipBtn.disabled = isEquipped;
        equipBtn.textContent = isEquipped ? "Active Companion ✓" : "Equip / Set Active";
        equipBtn.addEventListener("click", () => handleSetActiveCompanion(comp.id));
        item.append(perk, equipBtn);
      } else {
        const hint = document.createElement("p");
        hint.className = "dex-hint";
        hint.textContent = comp.catch_hint || "Try Golden Apples or Mystic Truffles.";
        item.append(hint);
      }

      creatureDexGrid.appendChild(item);
    });
  }

  function updateProgressRing() {
    const ratio =
      state.durationSeconds > 0 ? state.remainingSeconds / state.durationSeconds : 0;
    const clamped = Math.max(0, Math.min(1, ratio));
    const offset = RING_CIRCUMFERENCE * (1 - clamped);
    progressCircle.style.strokeDashoffset = `${offset}`;
    progressCircle.classList.toggle("is-complete", state.status === "completed");

    const pctComplete =
      state.status === "completed" ? 100 : Math.round((1 - clamped) * 100);
    if (journeyProgressFill) {
      journeyProgressFill.style.width = `${pctComplete}%`;
    }
    if (journeyTrainIcon) {
      journeyTrainIcon.style.left = `${pctComplete}%`;
    }
    if (journeyPctLabel) {
      journeyPctLabel.textContent = `${pctComplete}%`;
    }
  }

  function updatePresetButtons() {
    const locked = state.status === "running";
    presetButtons.forEach((btn) => {
      const btnSeconds = Number(btn.dataset.seconds);
      const btnDemo = btn.dataset.demo === "true";
      const isActive =
        btnSeconds === state.durationSeconds && btnDemo === Boolean(state.isDemo);
      btn.classList.toggle("active", isActive);
      btn.disabled = locked;
    });
    durationLockHint.textContent = locked
      ? "Reset timer to change duration"
      : "Pick a preset or test with Demo Mode";
  }

  function updateLastLinePreview() {
    const lastLine = getLastScratchpadLine();
    lastLineText.textContent = lastLine || "Nothing written yet";
  }

  function updateTimerTickUi() {
    const formatted = formatTime(state.remainingSeconds);
    timerDisplay.textContent = formatted;
    document.title =
      state.status === "running"
        ? `${formatted} — Focus Buddy`
        : "Focus Buddy — Creature Expedition Express";
    updateProgressRing();
  }

  function render() {
    timerDisplay.textContent = formatTime(state.remainingSeconds);
    document.title =
      state.status === "running"
        ? `${formatTime(state.remainingSeconds)} — Focus Buddy`
        : "Focus Buddy — Cozy Study Workspace";

    statusBadge.classList.remove("is-running", "is-paused");
    if (state.status === "running") {
      statusBadge.textContent = "Focusing";
      statusBadge.classList.add("is-running");
      startPauseBtn.textContent = "Pause";
      timerSubtext.textContent = "Tab-refocus guard is active";
    } else if (state.status === "paused") {
      statusBadge.textContent = "Paused";
      statusBadge.classList.add("is-paused");
      startPauseBtn.textContent = "Resume Focus";
      timerSubtext.textContent = "Paused — click Resume when ready";
    } else if (state.status === "completed") {
      statusBadge.textContent = "Complete";
      statusBadge.classList.add("is-running");
      startPauseBtn.textContent = "Start Focus";
      timerSubtext.textContent = "Session logged!";
    } else {
      statusBadge.textContent = "Ready";
      startPauseBtn.textContent = "Start Focus";
      timerSubtext.textContent = "Tab-refocus guard arms when running";
    }

    updateProgressRing();
    updatePresetButtons();
    updateLastLinePreview();
    renderPlayerHud();
  }

  function stopTicker() {
    if (tickIntervalId !== null) {
      clearInterval(tickIntervalId);
      tickIntervalId = null;
    }
  }

  async function completeSession() {
    stopTicker();
    state.remainingSeconds = 0;
    state.status = "completed";
    state.awaySinceMs = null;
    refocusModal.classList.add("hidden");
    render();

    const goalLabel = goalInput.value.trim() || "Focused Study Session";
    setSaveStatus("saving", "Calculating rewards...");

    try {
      const response = await fetch("/api/complete-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: goalLabel,
          duration_seconds: state.durationSeconds,
          scratchpad: scratchpadInput.value,
          is_demo: state.isDemo,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const nextState = data.state || {};
      const stats = nextState.stats || {};
      if (nextState.player) {
        state.player = nextState.player;
      }

      statSessions.textContent = stats.sessions_completed ?? statSessions.textContent;
      statMinutes.textContent = stats.minutes_studied ?? statMinutes.textContent;
      updateStreak(focusStreak + 1);
      renderPlayerHud();

      const rewards = data.rewards || {};
      const record = data.completed_record || {};
      const minsText =
        record.minutes_studied !== undefined ? `${record.minutes_studied} min` : "";

      if (rewards.leveled_up) {
        levelupBadge.textContent = `Level Up! Lv. ${rewards.level_after}`;
        levelupBadge.classList.remove("hidden");
        showLevelUpOverlay(rewards.level_after);
      } else {
        levelupBadge.classList.add("hidden");
      }

      completionHeading.textContent = `Completed "${goalLabel}"!`;
      completionMeta.textContent =
        `Logged ${minsText} at ${rewards.aura_at_completion ?? 100}% Focus Aura ` +
        `(${stats.sessions_completed} total sessions).`;

      const perkText = data.perk_applied || rewards.perk_applied;
      if (perkText) {
        completionPerkNote.textContent = perkText;
        completionPerkNote.classList.remove("hidden");
      } else {
        completionPerkNote.classList.add("hidden");
      }

      const totalBonusXp =
        (rewards.companion_bonus_xp || 0) + (rewards.upgrade_bonus_xp || 0);
      const xpBonusPart = totalBonusXp > 0 ? ` (+${totalBonusXp} bonus)` : "";
      rewardXpChip.textContent = `+${rewards.xp_earned ?? 0} XP${xpBonusPart}`;

      const totalBonusCoins =
        (rewards.companion_bonus_coins || 0) + (rewards.upgrade_bonus_coins || 0);
      const bonusPart = totalBonusCoins > 0 ? ` (+${totalBonusCoins} bonus)` : "";
      rewardCoinsChip.textContent = `+${rewards.coins_earned ?? 0} Focus Coins${bonusPart}`;
      rewardAuraChip.textContent =
        rewards.aura_restored > 0
          ? `+${rewards.aura_restored} Focus Aura`
          : `Aura at ${rewards.aura_after ?? 100}%`;

      completionBanner.classList.remove("hidden");
      setSaveStatus("saved", "Rewards saved");

      spawnFloatingReward(`+${rewards.xp_earned ?? 0} XP!`, "xp", timerDisplay);
      spawnFloatingReward(`+${rewards.coins_earned ?? 0} Coins!`, "coins", playerCoinsEl);
      if (rewards.aura_restored > 0) {
        spawnFloatingReward(`✨ +${rewards.aura_restored} AURA!`, "aura", auraFill);
      }
      if (window.SoundFX) {
        if (rewards.leveled_up) {
          window.SoundFX.playLevelUp();
        } else {
          window.SoundFX.playCoin();
        }
      }
    } catch (_err) {
      setSaveStatus("error", "Log failed");
    }
  }

  function startTimer() {
    if (state.status === "completed" || state.remainingSeconds <= 0) {
      state.remainingSeconds = state.durationSeconds;
    }
    completionBanner.classList.add("hidden");
    state.status = "running";
    state.isStartled = false;
    state.awaySinceMs = null;
    secondsSinceLastSync = 0;
    if (window.SoundFX) window.SoundFX.playStart();
    render();
    persistSession();

    stopTicker();
    tickIntervalId = setInterval(() => {
      if (state.status !== "running") return;
      state.remainingSeconds = Math.max(0, state.remainingSeconds - 1);
      secondsSinceLastSync += 1;
      if (state.remainingSeconds > 0 && secondsSinceLastSync % 5 === 0) {
        spawnFloatingReward("✨ Focus Tick!", "xp", timerDisplay);
      }
      updateTimerTickUi();

      if (state.remainingSeconds <= 0) {
        completeSession();
      } else if (secondsSinceLastSync >= 5) {
        secondsSinceLastSync = 0;
        persistSession();
      }
    }, 1000);
  }

  function pauseTimer({ fromTabSwitch = false } = {}) {
    if (state.status !== "running") return;
    stopTicker();
    state.status = "paused";
    if (fromTabSwitch) {
      state.awaySinceMs = Date.now();
    }
    render();
    persistSession({ useBeacon: fromTabSwitch });
  }

  function resetTimer() {
    stopTicker();
    state.status = "idle";
    state.remainingSeconds = state.durationSeconds;
    state.awaySinceMs = null;
    completionBanner.classList.add("hidden");
    refocusModal.classList.add("hidden");
    render();
    persistSession();
  }

  async function showRefocusOverlay(awaySeconds) {
    const goalText = goalInput.value.trim() || "Focused Study Session";
    const lastLine = getLastScratchpadLine();
    const companion = state.player.active_companion || defaultPlayer.active_companion;

    awayDurationText.textContent = formatAwayDuration(awaySeconds);
    refocusGoalText.textContent = goalText;
    refocusNoteText.textContent =
      lastLine || "No scratchpad note yet — jump right back in!";
    if (window.FocusSprites) {
      window.FocusSprites.renderCreature(refocusCompanionSprite, companion.id || "snail");
    }
    state.isStartled = true;
    renderPlayerHud();
    if (window.SoundFX) window.SoundFX.playRefocusAlert();
    refocusCompanionMessage.textContent =
      `${companion.name || "Shelly the Snail"} kept your spot warm! Ready to slide back into "${goalText}"?`;
    refocusPerkNote.classList.add("hidden");
    refocusAuraPill.className = "aura-impact-pill";
    refocusAuraPill.textContent = "Updating Focus Aura...";

    refocusModal.classList.remove("hidden");
    resumeFocusBtn.focus();

    try {
      const response = await fetch("/api/tab-return", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          away_seconds: Number(awaySeconds.toFixed(2)),
          goal: goalText,
          scratchpad: scratchpadInput.value,
          last_note: lastLine,
          remaining_seconds: state.remainingSeconds,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data.state && data.state.player) {
        state.player = data.state.player;
        renderPlayerHud();
      }

      if (data.grace_saved) {
        refocusAuraPill.className = "aura-impact-pill is-saved";
        refocusAuraPill.textContent = "Grace period saved your Aura!";
      } else if (data.aura_lost > 0) {
        updateStreak(0);
        refocusAuraPill.className = "aura-impact-pill is-lost";
        refocusAuraPill.textContent = `-${data.aura_lost} Focus Aura (${data.aura}% left)`;
      } else {
        refocusAuraPill.className = "aura-impact-pill is-lost";
        refocusAuraPill.textContent = `Aura at ${data.aura}% minimum`;
      }

      if (data.companion_message) {
        refocusCompanionMessage.textContent = data.companion_message;
      }
      if (data.perk_applied) {
        refocusPerkNote.textContent = data.perk_applied;
        refocusPerkNote.classList.remove("hidden");
      }
      setSaveStatus("saved", "Aura synced");
    } catch (_err) {
      refocusAuraPill.textContent = "Could not sync Aura";
    }
  }

  // Event listeners
  startPauseBtn.addEventListener("click", () => {
    if (state.status === "running") {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  resetBtn.addEventListener("click", resetTimer);

  newSessionBtn.addEventListener("click", () => {
    resetTimer();
    goalInput.focus();
  });

  gotoThrowZoneBtn.addEventListener("click", () => {
    if (window.SoundFX) window.SoundFX.playClick();
    switchView("throw");
  });
  if (tabThrowBtn) {
    tabThrowBtn.addEventListener("click", () => {
      if (window.SoundFX) window.SoundFX.playClick();
      switchView("throw");
    });
  }
  if (tabShopBtn) {
    tabShopBtn.addEventListener("click", () => {
      if (window.SoundFX) window.SoundFX.playClick();
      switchView("shop");
    });
  }
  if (tabDexBtn) {
    tabDexBtn.addEventListener("click", () => {
      if (window.SoundFX) window.SoundFX.playClick();
      switchView("dex");
    });
  }
  if (tabUpgradesBtn) {
    tabUpgradesBtn.addEventListener("click", () => {
      if (window.SoundFX) window.SoundFX.playClick();
      switchView("upgrades");
    });
  }
  if (completeNowBtn) {
    completeNowBtn.addEventListener("click", () => {
      if (state.status === "completed") return;
      completeSession();
    });
  }
  if (hudDemoBtn) {
    hudDemoBtn.addEventListener("click", () => {
      if (state.status === "running") return;
      state.durationSeconds = 10;
      state.remainingSeconds = 10;
      state.isDemo = true;
      state.status = "idle";
      completionBanner.classList.add("hidden");
      render();
      persistSession();
    });
  }
  if (scratchpadToggleBtn && scratchpadDrawer) {
    scratchpadToggleBtn.addEventListener("click", () => {
      const willOpen = scratchpadDrawer.classList.contains("hidden");
      scratchpadDrawer.classList.toggle("hidden", !willOpen);
      scratchpadToggleBtn.setAttribute("aria-expanded", String(willOpen));
    });
  }
  if (levelupOverlayClose && levelupOverlay) {
    levelupOverlayClose.addEventListener("click", () => {
      levelupOverlay.classList.add("hidden");
    });
  }
  if (soundToggleBtn && window.SoundFX) {
    soundToggleBtn.addEventListener("click", () => {
      window.SoundFX.toggle();
      syncSoundButton();
    });
  }
  throwBaitBtn.addEventListener("click", () => handleThrowBait(null));
  equipCaughtBtn.addEventListener("click", () => {
    if (state.lastCaughtId) {
      handleSetActiveCompanion(state.lastCaughtId);
    }
  });

  resetProgressTrigger.addEventListener("click", () => {
    resetProgressTrigger.classList.add("hidden");
    resetConfirmBar.classList.remove("hidden");
  });

  cancelResetBtn.addEventListener("click", () => {
    resetConfirmBar.classList.add("hidden");
    resetProgressTrigger.classList.remove("hidden");
  });

  confirmResetBtn.addEventListener("click", handleResetProgress);

  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.status === "running") return;
      const seconds = Number(btn.dataset.seconds);
      if (!seconds || seconds < 1) return;

      state.durationSeconds = seconds;
      state.remainingSeconds = seconds;
      state.isDemo = btn.dataset.demo === "true";
      state.status = "idle";
      completionBanner.classList.add("hidden");
      render();
      persistSession();
    });
  });

  goalInput.addEventListener("input", () => {
    state.goal = goalInput.value;
    scheduleSave();
  });

  scratchpadInput.addEventListener("input", () => {
    state.scratchpad = scratchpadInput.value;
    updateLastLinePreview();
    scheduleSave();
  });

  // Core Hackathon Hook: Tab-Switch Detection & Refocus Overlay
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (state.status === "running") {
        pauseTimer({ fromTabSwitch: true });
      }
    } else if (state.awaySinceMs !== null) {
      const elapsedSeconds = (Date.now() - state.awaySinceMs) / 1000;
      state.awaySinceMs = null;
      showRefocusOverlay(elapsedSeconds);
    }
  });

  resumeFocusBtn.addEventListener("click", () => {
    refocusModal.classList.add("hidden");
    startTimer();
  });

  window.addEventListener("beforeunload", () => {
    clearTimeout(saveDebounceId);
    persistSession({ useBeacon: true });
  });

  const trainScenery =
    trainSceneryCanvas && window.TrainScenery
      ? new window.TrainScenery(trainSceneryCanvas, {
          getMode: () => (state.isStartled ? "startled" : state.status),
          getLevel: () => (state.player && state.player.level) || 1,
          getBiomeId: () => getActiveBiome().id,
        })
      : null;

  const meadowStage =
    meadowCanvas && window.MeadowStage
      ? new window.MeadowStage(meadowCanvas, {
          onAimThrow: (bushIdx) => handleThrowBait(bushIdx),
          getBaitId: () => state.selectedBaitId,
          canThrow: () => state.status !== "running" && !state.isThrowing,
          getBiomeId: () => getActiveBiome().id,
        })
      : null;

  if (companionAvatarWrap) {
    companionAvatarWrap.addEventListener("click", interactWithCompanion);
    companionAvatarWrap.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" || evt.key === " ") {
        evt.preventDefault();
        interactWithCompanion();
      }
    });
  }

  // Initial render
  syncSoundButton();
  render();
})();
