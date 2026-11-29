(() => {
  "use strict";

  const STORAGE_KEY = "focusBuddySoundEnabled";
  let audioCtx = null;
  let enabled = localStorage.getItem(STORAGE_KEY) !== "false";

  function ensureContext() {
    if (!enabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone({
    freq = 440,
    endFreq = null,
    type = "triangle",
    duration = 0.1,
    volume = 0.08,
    delay = 0,
  }) {
    const ctx = ensureContext();
    if (!ctx) return;

    const startAt = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startAt + duration);
    }

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(volume, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  }

  function playNoiseBurst({ duration = 0.18, volume = 0.05, filterFreq = 900, delay = 0 }) {
    const ctx = ensureContext();
    if (!ctx) return;

    const startAt = ctx.currentTime + delay;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      channel[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, startAt);
    filter.Q.setValueAtTime(1.8, startAt);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startAt);
    gain.gain.linearRampToValueAtTime(volume, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startAt);
    src.stop(startAt + duration + 0.02);
  }

  const SoundFX = {
    isEnabled() {
      return enabled;
    },

    setEnabled(next) {
      enabled = Boolean(next);
      localStorage.setItem(STORAGE_KEY, String(enabled));
      if (enabled) {
        this.playClick();
      }
      return enabled;
    },

    toggle() {
      return this.setEnabled(!enabled);
    },

    playClick() {
      playTone({ freq: 580, endFreq: 420, type: "triangle", duration: 0.055, volume: 0.06 });
    },

    playStart() {
      playTone({ freq: 440, type: "triangle", duration: 0.09, volume: 0.07, delay: 0 });
      playTone({ freq: 660, type: "triangle", duration: 0.14, volume: 0.08, delay: 0.08 });
    },

    playWhoosh() {
      playNoiseBurst({ duration: 0.24, volume: 0.07, filterFreq: 1100 });
      playTone({ freq: 280, endFreq: 760, type: "sine", duration: 0.22, volume: 0.06 });
    },

    playRustle() {
      [0, 0.18, 0.38, 0.62, 0.88].forEach((offset, idx) => {
        playNoiseBurst({
          duration: 0.09,
          volume: 0.045,
          filterFreq: 750 + idx * 110,
          delay: offset,
        });
      });
    },

    playFanfare(rarity = "Common") {
      if (rarity === "Legendary") {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
        notes.forEach((n, idx) => {
          playTone({
            freq: n,
            type: "square",
            duration: idx === notes.length - 1 ? 0.34 : 0.13,
            volume: 0.055,
            delay: idx * 0.085,
          });
        });
        return;
      }
      if (rarity === "Rare") {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((n, idx) => {
          playTone({
            freq: n,
            type: "triangle",
            duration: idx === notes.length - 1 ? 0.28 : 0.12,
            volume: 0.08,
            delay: idx * 0.085,
          });
        });
        return;
      }
      const notes = [392, 493.88, 587.33];
      notes.forEach((n, idx) => {
        playTone({
          freq: n,
          type: "triangle",
          duration: idx === notes.length - 1 ? 0.22 : 0.11,
          volume: 0.075,
          delay: idx * 0.09,
        });
      });
    },

    playRefocusAlert() {
      playTone({ freq: 523.25, type: "sine", duration: 0.14, volume: 0.07, delay: 0 });
      playTone({ freq: 392.0, type: "sine", duration: 0.22, volume: 0.07, delay: 0.12 });
    },

    playLevelUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone({
          freq: n,
          type: "triangle",
          duration: idx === notes.length - 1 ? 0.28 : 0.1,
          volume: 0.085,
          delay: idx * 0.075,
        });
      });
    },

    playCoin() {
      playTone({ freq: 987.77, type: "square", duration: 0.06, volume: 0.04, delay: 0 });
      playTone({ freq: 1318.51, type: "square", duration: 0.14, volume: 0.04, delay: 0.055 });
    },

    playCompanionChime() {
      playTone({ freq: 659.25, type: "sine", duration: 0.1, volume: 0.075, delay: 0 });
      playTone({ freq: 880.0, type: "triangle", duration: 0.12, volume: 0.07, delay: 0.065 });
      playTone({ freq: 1174.66, type: "sine", duration: 0.18, volume: 0.06, delay: 0.13 });
    },
  };

  window.SoundFX = SoundFX;
})();
