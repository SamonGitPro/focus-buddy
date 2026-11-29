(() => {
  "use strict";

  const RARITY_PALETTES = {
    Common: { beam: "#10b981", glow: "#6ee7b7", flash: "rgba(16, 185, 129, 0.42)", confetti: ["#10b981", "#6ee7b7", "#a7f3d0", "#ffffff"] },
    Rare: { beam: "#3b82f6", glow: "#60a5fa", flash: "rgba(59, 130, 246, 0.48)", confetti: ["#3b82f6", "#60a5fa", "#a855f7", "#e0f2fe"] },
    Legendary: { beam: "#fbbf24", glow: "#f97316", flash: "rgba(251, 191, 36, 0.56)", confetti: ["#fbbf24", "#fde047", "#f43f5e", "#38bdf8", "#a855f7"] },
  };

  const RAINBOW_COLORS = ["#f43f5e", "#fb923c", "#fbbf24", "#10b981", "#38bdf8", "#a855f7"];

  const BAIT_COLORS = {
    berry: { main: "#6366f1", accent: "#a5b4fc", leaf: "#10b981" },
    apple: { main: "#fbbf24", accent: "#fef08a", leaf: "#10b981" },
    truffle: { main: "#a855f7", accent: "#fde047", leaf: "#fef3c7" },
  };

  class MeadowStage {
    constructor(canvas, { onAimThrow, getBaitId, canThrow }) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onAimThrow = onAimThrow;
      this.getBaitId = getBaitId;
      this.canThrow = canThrow;

      this.width = 520;
      this.height = 220;
      this.time = 0;

      // 3 Sanctuary bushes (normalized x/y)
      this.bushes = [
        { name: "Left Meadow", rx: 0.34, ry: 0.66, scale: 0.92, shake: 0 },
        { name: "Center Glow-Tree", rx: 0.56, ry: 0.63, scale: 1.05, shake: 0 },
        { name: "Right Crystal Pond", rx: 0.78, ry: 0.68, scale: 0.96, shake: 0 },
      ];

      this.launchOrigin = { rx: 0.14, ry: 0.79 };
      this.isDragging = false;
      this.dragStartPos = null;
      this.dragPos = null;
      this.hoveredBushIdx = 1;
      this.hoveringBushIdx = null;

      this.stars = Array.from({ length: 24 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.45,
        r: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      }));

      this.fireflies = Array.from({ length: 14 }, () => ({
        x: Math.random(),
        y: 0.25 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.00022,
        vy: (Math.random() - 0.5) * 0.00018,
        phase: Math.random() * Math.PI * 2,
      }));

      this.grassBlades = Array.from({ length: 42 }, (_, i) => ({
        rx: (i + 0.4) / 42,
        h: 10 + (i % 4) * 4,
        phase: i * 0.45,
      }));

      this.particles = [];
      this.sequence = null; // { phase, startTime, targetBush, baitId, rarity, ... }

      this._bindEvents();
      this._resize();
      this._loop();
    }

    _resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height || 220;
        this.canvas.width = Math.round(this.width * dpr);
        this.canvas.height = Math.round(this.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    _getPointerCoords(evt) {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
      const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    }

    _nearestBushIndex(x, y) {
      let bestIdx = 1;
      let bestDist = Infinity;
      this.bushes.forEach((b, idx) => {
        const bx = b.rx * this.width;
        const by = b.ry * this.height;
        const dist = Math.hypot(x - bx, y - by);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    }

    _hitTestBush(x, y) {
      let bestIdx = null;
      let bestDist = 48;
      this.bushes.forEach((b, idx) => {
        const bx = b.rx * this.width;
        const by = b.ry * this.height;
        const dist = Math.hypot(x - bx, y - by);
        if (dist <= bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    }

    _bindEvents() {
      window.addEventListener("resize", () => this._resize());

      const startAim = (evt) => {
        if (this.sequence || !this.canThrow()) return;
        const pos = this._getPointerCoords(evt);
        this.isDragging = true;
        this.dragStartPos = pos;
        this.dragPos = pos;
        const hitIdx = this._hitTestBush(pos.x, pos.y);
        this.hoveredBushIdx = hitIdx !== null ? hitIdx : this._nearestBushIndex(pos.x, pos.y);
      };

      const moveAim = (evt) => {
        if (this.isDragging) {
          if (evt.cancelable) evt.preventDefault();
          const pos = this._getPointerCoords(evt);
          this.dragPos = pos;
          this.hoveredBushIdx = this._nearestBushIndex(pos.x, pos.y);
          return;
        }
        if (evt.target === this.canvas && !this.sequence && this.canThrow()) {
          const pos = this._getPointerCoords(evt);
          const hit = this._hitTestBush(pos.x, pos.y);
          this.hoveringBushIdx = hit;
          this.canvas.style.cursor = hit !== null ? "pointer" : "grab";
        }
      };

      const clearHover = () => {
        this.hoveringBushIdx = null;
        this.canvas.style.cursor = "grab";
      };

      const releaseAim = (evt) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        const endPos = this.dragPos || this.dragStartPos;
        const movedDist =
          this.dragStartPos && endPos
            ? Math.hypot(endPos.x - this.dragStartPos.x, endPos.y - this.dragStartPos.y)
            : 999;
        let targetIdx = this.hoveredBushIdx;
        if (movedDist < 8 && this.dragStartPos) {
          const clickedBush = this._hitTestBush(this.dragStartPos.x, this.dragStartPos.y);
          if (clickedBush === null) {
            this.dragPos = null;
            this.dragStartPos = null;
            return;
          }
          targetIdx = clickedBush;
        }
        this.dragPos = null;
        this.dragStartPos = null;
        if (!this.sequence && this.canThrow()) {
          this.onAimThrow(targetIdx);
        }
      };

      this.canvas.addEventListener("mousedown", startAim);
      this.canvas.addEventListener("mouseleave", clearHover);
      window.addEventListener("mousemove", moveAim);
      window.addEventListener("mouseup", releaseAim);

      this.canvas.addEventListener("touchstart", startAim, { passive: true });
      window.addEventListener("touchmove", moveAim, { passive: false });
      window.addEventListener("touchend", releaseAim);
    }

    _spawnLeaves(bx, by) {
      const colors = ["#10b981", "#34d399", "#059669"];
      for (let i = 0; i < 8; i += 1) {
        this.particles.push({
          kind: "leaf",
          x: bx + (Math.random() - 0.5) * 26,
          y: by - 12 + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 2.4,
          vy: -1.6 - Math.random() * 1.8,
          gravity: 0.06,
          size: 4 + Math.random() * 3,
          color: colors[i % colors.length],
          life: 1,
          decay: 0.018,
          rot: Math.random() * Math.PI,
        });
      }
    }

    _spawnAlertSymbol(bx, by, symbol) {
      this.particles.push({
        kind: "symbol",
        text: symbol,
        x: bx + (Math.random() - 0.5) * 28,
        y: by - 36,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -1.1,
        gravity: 0.015,
        color: symbol === "!" ? "#fbbf24" : "#38bdf8",
        life: 1,
        decay: 0.02,
      });
    }

    _spawnConfetti(bx, by, rarity) {
      const palette = (RARITY_PALETTES[rarity] || RARITY_PALETTES.Common).confetti;
      for (let i = 0; i < 28; i += 1) {
        const angle = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8;
        const speed = 2.1 + Math.random() * 3.4;
        this.particles.push({
          kind: "confetti",
          x: bx,
          y: by - 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          gravity: 0.08,
          size: 4 + Math.random() * 3.5,
          color: palette[i % palette.length],
          life: 1,
          decay: 0.014,
          rot: Math.random() * Math.PI,
        });
      }
    }

    async playThrowSequence(baitId, apiPromise, bushIdx = null) {
      this._resize();
      const targetIdx =
        bushIdx !== null && bushIdx >= 0 && bushIdx < this.bushes.length
          ? bushIdx
          : Math.floor(Math.random() * this.bushes.length);

      const startNow = performance.now();
      this.sequence = {
        phase: "arc",
        startTime: startNow,
        targetIdx,
        baitId,
        rarity: "Common",
        lastAlertAt: 0,
      };

      if (window.SoundFX) window.SoundFX.playWhoosh();

      // Stage 1: Arc flight (520ms)
      await new Promise((resolve) => setTimeout(resolve, 520));

      const bush = this.bushes[targetIdx];
      const bx = bush.rx * this.width;
      const by = bush.ry * this.height;

      // Stage 2: Rustle bush for ~1450ms while waiting on API
      this.sequence.phase = "rustle";
      this.sequence.startTime = performance.now();
      this._spawnLeaves(bx, by);
      this._spawnAlertSymbol(bx, by, "?");
      if (window.SoundFX) window.SoundFX.playRustle();

      const rustleTimer = new Promise((resolve) => setTimeout(resolve, 1450));
      const [, apiResult] = await Promise.all([rustleTimer, apiPromise]);

      if (!apiResult || !apiResult.ok) {
        this.sequence = null;
        return apiResult;
      }

      const rarity = (apiResult.data && apiResult.data.rarity) || "Common";
      this.sequence.phase = "beam";
      this.sequence.rarity = rarity;
      this.sequence.startTime = performance.now();
      this._spawnConfetti(bx, by, rarity);
      if (window.SoundFX) window.SoundFX.playFanfare(rarity);

      // Let the rarity light beam shine for 480ms before popping the reveal card
      await new Promise((resolve) => setTimeout(resolve, 480));
      this.sequence = null;
      return apiResult;
    }

    _parabolicPoint(t, sx, sy, tx, ty) {
      const peakY = Math.min(sy, ty) - 68;
      const u = 1 - t;
      return {
        x: sx + (tx - sx) * t,
        y: u * u * sy + 2 * u * t * peakY + t * t * ty,
      };
    }

    _drawBackground(ctx, w, h) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#0b1220");
      sky.addColorStop(0.62, "#132038");
      sky.addColorStop(1, "#0f2424");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Stars
      this.stars.forEach((s) => {
        const alpha = 0.35 + 0.55 * Math.sin(this.time * 0.03 + s.phase);
        ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(s.x * w), Math.round(s.y * h), s.r * 1.6, s.r * 1.6);
      });

      // Crescent moon glow
      const mx = w * 0.86;
      const my = h * 0.2;
      ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
      ctx.beginPath();
      ctx.arc(mx, my, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#101b30";
      ctx.beginPath();
      ctx.arc(mx + 5, my - 3, 10, 0, Math.PI * 2);
      ctx.fill();

      // Distant hills
      ctx.fillStyle = "#10282a";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.25, h * 0.52, w * 0.55, h * 0.68);
      ctx.quadraticCurveTo(w * 0.8, h * 0.54, w, h * 0.68);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Foreground meadow ground
      const ground = ctx.createLinearGradient(0, h * 0.65, 0, h);
      ground.addColorStop(0, "#0b3b2e");
      ground.addColorStop(1, "#06251f");
      ctx.fillStyle = ground;
      ctx.fillRect(0, h * 0.67, w, h * 0.33);

      // Center Glow-Tree subtle golden aura
      const glowX = w * 0.56;
      const glowY = h * 0.58;
      const treeGlow = ctx.createRadialGradient(glowX, glowY, 4, glowX, glowY, 46);
      treeGlow.addColorStop(0, "rgba(251, 191, 36, 0.22)");
      treeGlow.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = treeGlow;
      ctx.beginPath();
      ctx.arc(glowX, glowY, 46, 0, Math.PI * 2);
      ctx.fill();

      // Right Crystal Pond shimmer
      const pondX = w * 0.85;
      const pondY = h * 0.84;
      const pondGrad = ctx.createRadialGradient(pondX, pondY, 4, pondX, pondY, 44);
      pondGrad.addColorStop(0, "rgba(56, 189, 248, 0.42)");
      pondGrad.addColorStop(0.7, "rgba(99, 102, 241, 0.25)");
      pondGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = pondGrad;
      ctx.beginPath();
      ctx.ellipse(pondX, pondY, 42, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Swaying grass blades
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      this.grassBlades.forEach((g) => {
        const gx = g.rx * w;
        const gy = h * 0.72 + (g.phase % 3) * 10;
        const sway = Math.sin(this.time * 0.05 + g.phase) * 3.5;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + sway * 0.5, gy - g.h * 0.6, gx + sway, gy - g.h);
        ctx.stroke();
      });
    }

    _drawBush(ctx, bush, idx) {
      const bx = bush.rx * this.width;
      const by = bush.ry * this.height;
      let shakeX = 0;
      let scaleY = 1;

      if (this.sequence && this.sequence.phase === "rustle" && this.sequence.targetIdx === idx) {
        const elapsed = performance.now() - this.sequence.startTime;
        shakeX = Math.sin(elapsed * 0.045) * 6.5;
        scaleY = 1 + Math.sin(elapsed * 0.03) * 0.08;
      }

      ctx.save();
      ctx.translate(bx + shakeX, by);
      ctx.scale(bush.scale, bush.scale * scaleY);

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
      ctx.beginPath();
      ctx.ellipse(0, 12, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bush puffs
      ctx.fillStyle = "#065f46";
      ctx.beginPath();
      ctx.arc(-18, 0, 18, 0, Math.PI * 2);
      ctx.arc(18, 0, 18, 0, Math.PI * 2);
      ctx.arc(0, -10, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(-14, -4, 13, 0, Math.PI * 2);
      ctx.arc(14, -3, 13, 0, Math.PI * 2);
      ctx.arc(0, -14, 16, 0, Math.PI * 2);
      ctx.fill();

      // Little highlight berries/flowers
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(-10, -8, 4, 4);
      ctx.fillRect(10, -4, 4, 4);

      const isHighlighted =
        !this.sequence &&
        this.canThrow() &&
        ((this.isDragging && this.hoveredBushIdx === idx) ||
          (!this.isDragging && this.hoveringBushIdx === idx));

      if (isHighlighted) {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, -4, 34, 0, Math.PI * 2);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.font = "bold 10px 'Inter', sans-serif";
        ctx.textAlign = "center";
        const label = bush.name || `Bush ${idx + 1}`;
        const labelW = ctx.measureText(label).width + 14;
        ctx.fillStyle = "rgba(11, 17, 32, 0.88)";
        ctx.fillRect(-labelW / 2, -52, labelW, 18);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
        ctx.lineWidth = 1;
        ctx.strokeRect(-labelW / 2, -52, labelW, 18);
        ctx.fillStyle = "#fde68a";
        ctx.fillText(label, 0, -39);
      }
      ctx.restore();
    }

    _drawBaitToken(ctx, x, y, baitId, rot = 0, scale = 1) {
      const pal = BAIT_COLORS[baitId] || BAIT_COLORS.berry;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);

      ctx.fillStyle = pal.main;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(-3, -3, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.leaf;
      ctx.beginPath();
      ctx.ellipse(4, -10, 5, 2.6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawLaunchPadAndAim(ctx) {
      const sx = this.launchOrigin.rx * this.width;
      const sy = this.launchOrigin.ry * this.height;

      // Cozy wooden stump / sling pad
      ctx.fillStyle = "#78350f";
      ctx.fillRect(sx - 12, sy + 2, 24, 12);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(sx - 14, sy, 28, 5);

      if (!this.sequence && this.canThrow()) {
        this._drawBaitToken(ctx, sx, sy - 8, this.getBaitId(), Math.sin(this.time * 0.06) * 0.1, 0.95);
      }

      const previewBushIdx = this.isDragging
        ? this.hoveredBushIdx
        : !this.sequence && this.canThrow()
          ? this.hoveringBushIdx
          : null;

      if (previewBushIdx !== null && this.bushes[previewBushIdx]) {
        const target = this.bushes[previewBushIdx];
        const tx = target.rx * this.width;
        const ty = target.ry * this.height - 8;

        ctx.save();
        for (let i = 1; i <= 11; i += 1) {
          const t = i / 12;
          const pt = this._parabolicPoint(t, sx, sy - 8, tx, ty);
          ctx.fillStyle = `rgba(251, 191, 36, ${(0.92 - t * 0.45).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, i === 11 ? 4 : 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawSequenceEffects(ctx) {
      if (!this.sequence) return;
      const now = performance.now();
      const target = this.bushes[this.sequence.targetIdx];
      const sx = this.launchOrigin.rx * this.width;
      const sy = this.launchOrigin.ry * this.height - 8;
      const tx = target.rx * this.width;
      const ty = target.ry * this.height - 6;

      if (this.sequence.phase === "arc") {
        const t = Math.min(1, (now - this.sequence.startTime) / 520);
        const pt = this._parabolicPoint(t, sx, sy, tx, ty);
        const rColor = RAINBOW_COLORS[Math.floor(t * RAINBOW_COLORS.length * 2) % RAINBOW_COLORS.length];
        this.particles.push({
          kind: "spark",
          x: pt.x + (Math.random() - 0.5) * 6,
          y: pt.y + (Math.random() - 0.5) * 6,
          vx: 0,
          vy: 0.25,
          gravity: 0,
          size: 3.4,
          color: rColor,
          life: 1,
          decay: 0.045,
        });
        this._drawBaitToken(ctx, pt.x, pt.y, this.sequence.baitId, t * Math.PI * 3, 1.12);
      } else if (this.sequence.phase === "rustle") {
        if (now - this.sequence.lastAlertAt > 260) {
          this.sequence.lastAlertAt = now;
          this._spawnAlertSymbol(tx, ty, Math.random() > 0.45 ? "!" : "?");
          this._spawnLeaves(tx, ty);
        }
      } else if (this.sequence.phase === "beam") {
        const t = Math.min(1, (now - this.sequence.startTime) / 480);
        const pal = RARITY_PALETTES[this.sequence.rarity] || RARITY_PALETTES.Common;
        const beamW = 44 + Math.sin(t * Math.PI) * 32;
        const grad = ctx.createLinearGradient(tx - beamW / 2, 0, tx + beamW / 2, 0);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(0.5, pal.beam);
        grad.addColorStop(1, "transparent");

        ctx.save();
        // Rarity colour flash across meadow
        ctx.fillStyle = pal.flash;
        ctx.globalAlpha = Math.max(0, 1 - t * 1.15);
        ctx.fillRect(0, 0, this.width, this.height);

        ctx.globalAlpha = 0.85 * (1 - t * 0.2);
        ctx.fillStyle = grad;
        ctx.fillRect(tx - beamW / 2, 0, beamW, ty + 10);
        ctx.restore();
      }
    }

    _updateAndDrawParticles(ctx) {
      // Fireflies
      this.fireflies.forEach((f) => {
        f.x = (f.x + f.vx + 1) % 1;
        f.y += f.vy;
        if (f.y < 0.2 || f.y > 0.78) f.vy *= -1;
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * 0.06 + f.phase));
        ctx.fillStyle = `rgba(251, 191, 36, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x * this.width, f.y * this.height, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      this.particles = this.particles.filter((p) => p.life > 0);
      this.particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity || 0;
        p.life -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.kind === "symbol") {
          ctx.font = "bold 16px 'Silkscreen', monospace";
          ctx.fillStyle = p.color;
          ctx.textAlign = "center";
          ctx.fillText(p.text, p.x, p.y);
        } else if (p.kind === "confetti" || p.kind === "leaf") {
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot || 0) + (1 - p.life) * 4);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    }

    _loop() {
      this.time += 1;
      const ctx = this.ctx;
      if (this.width > 0 && this.height > 0) {
        this._drawBackground(ctx, this.width, this.height);
        this.bushes.forEach((b, idx) => this._drawBush(ctx, b, idx));
        this._drawLaunchPadAndAim(ctx);
        this._drawSequenceEffects(ctx);
        this._updateAndDrawParticles(ctx);
      }
      requestAnimationFrame(() => this._loop());
    }
  }

  window.MeadowStage = MeadowStage;
})();
