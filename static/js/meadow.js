(() => {
  "use strict";

  const RARITY_PALETTES = {
    Common: {
      beam: "#10b981",
      glow: "#6ee7b7",
      flash: "rgba(16, 185, 129, 0.45)",
      confetti: ["#22c55e", "#10b981", "#6ee7b7", "#a7f3d0", "#ffffff"],
    },
    Rare: {
      beam: "#06b6d4",
      glow: "#60a5fa",
      flash: "rgba(6, 182, 212, 0.5)",
      confetti: ["#06b6d4", "#3b82f6", "#818cf8", "#e0f2fe", "#facc15"],
    },
    Legendary: {
      beam: "#facc15",
      glow: "#f97316",
      flash: "rgba(250, 204, 21, 0.6)",
      confetti: ["#facc15", "#f97316", "#ec4899", "#a855f7", "#38bdf8", "#ffffff"],
    },
  };

  const RAINBOW_COLORS = [
    "#f43f5e",
    "#f97316",
    "#facc15",
    "#22c55e",
    "#06b6d4",
    "#818cf8",
    "#ec4899",
  ];

  const BAIT_COLORS = {
    berry: { main: "#06b6d4", accent: "#67e8f9", leaf: "#22c55e" },
    apple: { main: "#facc15", accent: "#fef08a", leaf: "#22c55e" },
    truffle: { main: "#ec4899", accent: "#fde047", leaf: "#fef3c7" },
  };

  class MeadowStage {
    constructor(canvas, { onAimThrow, getBaitId, canThrow }) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onAimThrow = onAimThrow;
      this.getBaitId = getBaitId;
      this.canThrow = canThrow;

      this.width = 520;
      this.height = 280;
      this.time = 0;

      // 3 Sanctuary interactive targets in wide arena
      this.bushes = [
        { name: "Left Meadow", rx: 0.28, ry: 0.68, scale: 0.98, shake: 0 },
        { name: "Center Glow-Tree", rx: 0.55, ry: 0.64, scale: 1.18, shake: 0 },
        { name: "Right Crystal Pond", rx: 0.82, ry: 0.70, scale: 1.02, shake: 0 },
      ];

      this.launchOrigin = { rx: 0.12, ry: 0.84 };
      this.isDragging = false;
      this.dragStartPos = null;
      this.dragPos = null;
      this.hoveredBushIdx = 1;
      this.hoveringBushIdx = null;

      // Forest background elements
      this.fireflies = Array.from({ length: 18 }, () => ({
        x: Math.random(),
        y: 0.2 + Math.random() * 0.65,
        vx: (Math.random() - 0.5) * 0.0003,
        vy: (Math.random() - 0.5) * 0.00025,
        phase: Math.random() * Math.PI * 2,
      }));

      this.butterflies = Array.from({ length: 4 }, () => ({
        x: Math.random(),
        y: 0.35 + Math.random() * 0.4,
        vx: 0.0006 + Math.random() * 0.0006,
        phase: Math.random() * Math.PI * 2,
        color: RAINBOW_COLORS[Math.floor(Math.random() * RAINBOW_COLORS.length)],
      }));

      this.wildflowers = Array.from({ length: 28 }, (_, i) => ({
        rx: 0.05 + (i / 28) * 0.9 + (Math.random() - 0.5) * 0.04,
        ry: 0.76 + (Math.sin(i * 1.7) * 0.14 + 0.14) * 0.55,
        type: i % 3 === 0 ? "poppy" : i % 3 === 1 ? "daisy" : "buttercup",
        size: 3.5 + (i % 4),
      }));

      this.grassBlades = Array.from({ length: 55 }, (_, i) => ({
        rx: (i + 0.5) / 55,
        h: 12 + (i % 5) * 4,
        phase: i * 0.42,
      }));

      this.particles = [];
      this.sequence = null; // { phase, startTime, targetIdx, baitId, rarity, ... }

      this._bindEvents();
      this._resize();
      this._loop();
    }

    _resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height || 280;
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
      let bestDist = 58;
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
        this.hoveredBushIdx =
          hitIdx !== null ? hitIdx : this._nearestBushIndex(pos.x, pos.y);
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

      const releaseAim = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        const endPos = this.dragPos || this.dragStartPos;
        const movedDist =
          this.dragStartPos && endPos
            ? Math.hypot(endPos.x - this.dragStartPos.x, endPos.y - this.dragStartPos.y)
            : 999;
        let targetIdx = this.hoveredBushIdx;
        if (movedDist < 10 && this.dragStartPos) {
          const clickedBush = this._hitTestBush(
            this.dragStartPos.x,
            this.dragStartPos.y
          );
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
      const colors = ["#22c55e", "#10b981", "#34d399", "#86efac", "#facc15"];
      for (let i = 0; i < 14; i += 1) {
        this.particles.push({
          kind: "leaf",
          x: bx + (Math.random() - 0.5) * 36,
          y: by - 14 + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 3.5,
          vy: -2.2 - Math.random() * 2.4,
          gravity: 0.08,
          size: 4 + Math.random() * 4,
          color: colors[i % colors.length],
          life: 1,
          decay: 0.02,
          rot: Math.random() * Math.PI,
        });
      }
    }

    _spawnImpactRing(bx, by, color = "#facc15") {
      this.particles.push({
        kind: "ring",
        x: bx,
        y: by,
        size: 8,
        maxSize: 42,
        color,
        life: 1,
        decay: 0.035,
      });
    }

    _spawnAlertSymbol(bx, by, text = "!") {
      this.particles.push({
        kind: "symbol",
        x: bx + (Math.random() - 0.5) * 12,
        y: by - 36,
        vx: 0,
        vy: -0.6,
        text,
        color: "#fde047",
        life: 1,
        decay: 0.03,
      });
    }

    _spawnConfetti(bx, by, rarity = "Common") {
      const pal = RARITY_PALETTES[rarity] || RARITY_PALETTES.Common;
      const palette = pal.confetti;
      for (let i = 0; i < 34; i += 1) {
        const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.3;
        const spd = 2.4 + Math.random() * 3.8;
        this.particles.push({
          kind: "confetti",
          x: bx,
          y: by - 16,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 2.8,
          gravity: 0.1,
          size: 4 + Math.random() * 4,
          color: palette[i % palette.length],
          life: 1,
          decay: 0.016,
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
      const FLIGHT_MS = 440;
      this.sequence = {
        phase: "arc",
        startTime: startNow,
        flightDuration: FLIGHT_MS,
        targetIdx,
        baitId,
        rarity: "Common",
        lastAlertAt: 0,
      };

      if (window.SoundFX) window.SoundFX.playWhoosh();

      // Snappy, smooth parabolic arc flight (440ms)
      await new Promise((resolve) => setTimeout(resolve, FLIGHT_MS));

      const bush = this.bushes[targetIdx];
      const bx = bush.rx * this.width;
      const by = bush.ry * this.height;

      // Impact effects
      this._spawnImpactRing(bx, by, "#facc15");
      this._spawnLeaves(bx, by);
      this._spawnAlertSymbol(bx, by, "✦");

      // Stage 2: Rustle bush anticipation while awaiting API (~750ms)
      this.sequence.phase = "rustle";
      this.sequence.startTime = performance.now();
      if (window.SoundFX) window.SoundFX.playRustle();

      const rustleTimer = new Promise((resolve) => setTimeout(resolve, 750));
      const [, apiResult] = await Promise.all([rustleTimer, apiPromise]);

      if (!apiResult || !apiResult.ok) {
        this.sequence = null;
        return apiResult;
      }

      const rarity = (apiResult.data && apiResult.data.rarity) || "Common";
      this.sequence.phase = "beam";
      this.sequence.rarity = rarity;
      this.sequence.startTime = performance.now();
      this.sequence.caughtId =
        apiResult.data && apiResult.data.caught_companion
          ? apiResult.data.caught_companion.id
          : "snail";

      this._spawnConfetti(bx, by, rarity);
      if (window.SoundFX) window.SoundFX.playFanfare(rarity);

      // Stage 3: Beam of light & creature pop-out jump (460ms)
      await new Promise((resolve) => setTimeout(resolve, 460));
      this.sequence = null;
      return apiResult;
    }

    _parabolicPoint(t, sx, sy, tx, ty) {
      const peakY = Math.min(sy, ty) - 86;
      const u = 1 - t;
      return {
        x: sx + (tx - sx) * t,
        y: u * u * sy + 2 * u * t * peakY + t * t * ty,
      };
    }

    _drawBackground(ctx, w, h) {
      // 1. Lush twilight grove sky
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75);
      sky.addColorStop(0, "#064e3b");
      sky.addColorStop(0.38, "#047857");
      sky.addColorStop(0.72, "#10b981");
      sky.addColorStop(1, "#34d399");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Dappled morning sun rays streaming from top-left
      ctx.save();
      const rayGrad = ctx.createLinearGradient(0, 0, w * 0.8, h);
      rayGrad.addColorStop(0, "rgba(254, 240, 138, 0.25)");
      rayGrad.addColorStop(0.5, "rgba(52, 211, 153, 0.12)");
      rayGrad.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = rayGrad;
      [
        [0.05, 0.22],
        [0.2, 0.45],
        [0.38, 0.68],
        [0.55, 0.88],
      ].forEach(([x1, x2]) => {
        ctx.beginPath();
        ctx.moveTo(w * x1, 0);
        ctx.lineTo(w * (x1 + 0.12), 0);
        ctx.lineTo(w * x2, h);
        ctx.lineTo(w * (x2 - 0.14), h);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      // 3. Distant green mountain ridge
      ctx.fillStyle = "rgba(6, 78, 59, 0.75)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.58);
      ctx.quadraticCurveTo(w * 0.22, h * 0.42, w * 0.45, h * 0.52);
      ctx.quadraticCurveTo(w * 0.72, h * 0.38, w, h * 0.55);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // 4. Background Pine Trees across the ridge
      ctx.fillStyle = "#065f46";
      [0.08, 0.18, 0.35, 0.68, 0.88, 0.94].forEach((rx) => {
        const px = rx * w;
        const py = h * 0.52;
        ctx.beginPath();
        ctx.moveTo(px, py - 32);
        ctx.lineTo(px - 14, py);
        ctx.lineTo(px + 14, py);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px, py - 46);
        ctx.lineTo(px - 11, py - 18);
        ctx.lineTo(px + 11, py - 18);
        ctx.closePath();
        ctx.fill();
      });

      // 5. Rolling lush emerald midground hill
      const midHill = ctx.createLinearGradient(0, h * 0.52, 0, h * 0.8);
      midHill.addColorStop(0, "#059669");
      midHill.addColorStop(1, "#047857");
      ctx.fillStyle = midHill;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.65);
      ctx.quadraticCurveTo(w * 0.3, h * 0.52, w * 0.62, h * 0.63);
      ctx.quadraticCurveTo(w * 0.85, h * 0.56, w, h * 0.64);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // 6. Foreground vibrant lime/emerald meadow
      const fgGround = ctx.createLinearGradient(0, h * 0.64, 0, h);
      fgGround.addColorStop(0, "#10b981");
      fgGround.addColorStop(0.35, "#059669");
      fgGround.addColorStop(1, "#064e3b");
      ctx.fillStyle = fgGround;
      ctx.fillRect(0, h * 0.66, w, h * 0.34);

      // 7. Center ancient Glow-Tree backdrop canopy
      const treeX = w * 0.55;
      const treeY = h * 0.52;
      // Majestic trunk
      ctx.fillStyle = "#78350f";
      ctx.fillRect(treeX - 10, treeY, 20, h * 0.22);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(treeX - 6, treeY, 12, h * 0.22);

      // Sprawling leafy canopy
      const canopyGrad = ctx.createRadialGradient(
        treeX,
        treeY - 24,
        8,
        treeX,
        treeY - 24,
        78
      );
      canopyGrad.addColorStop(0, "#34d399");
      canopyGrad.addColorStop(0.65, "#10b981");
      canopyGrad.addColorStop(1, "#047857");
      ctx.fillStyle = canopyGrad;
      ctx.beginPath();
      ctx.arc(treeX, treeY - 28, 44, 0, Math.PI * 2);
      ctx.arc(treeX - 34, treeY - 18, 30, 0, Math.PI * 2);
      ctx.arc(treeX + 34, treeY - 18, 30, 0, Math.PI * 2);
      ctx.arc(treeX, treeY - 54, 34, 0, Math.PI * 2);
      ctx.fill();

      // Hanging glowing fruit orbs on center tree
      [
        [-24, -18],
        [18, -26],
        [-8, -44],
        [28, -8],
      ].forEach(([dx, dy]) => {
        ctx.fillStyle = "rgba(250, 204, 21, 0.4)";
        ctx.beginPath();
        ctx.arc(treeX + dx, treeY + dy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(treeX + dx, treeY + dy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // 8. Right Crystal Pond
      const pondX = w * 0.84;
      const pondY = h * 0.85;
      const pondGrad = ctx.createRadialGradient(
        pondX,
        pondY,
        4,
        pondX,
        pondY,
        54
      );
      pondGrad.addColorStop(0, "#38bdf8");
      pondGrad.addColorStop(0.5, "#0284c7");
      pondGrad.addColorStop(0.85, "#0369a1");
      pondGrad.addColorStop(1, "rgba(6, 78, 59, 0)");
      ctx.fillStyle = pondGrad;
      ctx.beginPath();
      ctx.ellipse(pondX, pondY, 52, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Water lily pad
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.ellipse(pondX - 14, pondY - 3, 10, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ec4899";
      ctx.beginPath();
      ctx.arc(pondX - 14, pondY - 5, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // 9. Wildflowers in the foreground
      this.wildflowers.forEach((wf) => {
        const fx = wf.rx * w;
        const fy = wf.ry * h;
        if (wf.type === "poppy") {
          ctx.fillStyle = "#f43f5e";
          ctx.beginPath();
          ctx.arc(fx, fy, wf.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.arc(fx, fy, wf.size * 0.35, 0, Math.PI * 2);
          ctx.fill();
        } else if (wf.type === "daisy") {
          ctx.fillStyle = "#ffffff";
          for (let p = 0; p < 5; p += 1) {
            const pa = (Math.PI * 2 * p) / 5;
            ctx.beginPath();
            ctx.arc(
              fx + Math.cos(pa) * (wf.size * 0.7),
              fy + Math.sin(pa) * (wf.size * 0.7),
              wf.size * 0.45,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.arc(fx, fy, wf.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Buttercup
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(fx, fy, wf.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 10. Swaying lush grass blades
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2.2;
      this.grassBlades.forEach((g) => {
        const gx = g.rx * w;
        const gy = h * 0.72 + (g.phase % 4) * 8;
        const sway = Math.sin(this.time * 0.05 + g.phase) * 4;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(
          gx + sway * 0.5,
          gy - g.h * 0.6,
          gx + sway,
          gy - g.h
        );
        ctx.stroke();
      });
    }

    _drawBush(ctx, bush, idx) {
      const bx = bush.rx * this.width;
      const by = bush.ry * this.height;
      let shakeX = 0;
      let scaleY = 1;

      if (
        this.sequence &&
        this.sequence.phase === "rustle" &&
        this.sequence.targetIdx === idx
      ) {
        const elapsed = performance.now() - this.sequence.startTime;
        shakeX = Math.sin(elapsed * 0.055) * 8.5;
        scaleY = 1 + Math.sin(elapsed * 0.04) * 0.12;
      }

      ctx.save();
      ctx.translate(bx + shakeX, by);
      ctx.scale(bush.scale, bush.scale * scaleY);

      // Deep ground shadow
      ctx.fillStyle = "rgba(6, 78, 59, 0.45)";
      ctx.beginPath();
      ctx.ellipse(0, 14, 38, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bush puffs in 2 layers
      ctx.fillStyle = "#047857";
      ctx.beginPath();
      ctx.arc(-22, 2, 20, 0, Math.PI * 2);
      ctx.arc(22, 2, 20, 0, Math.PI * 2);
      ctx.arc(0, -12, 25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(-16, -2, 16, 0, Math.PI * 2);
      ctx.arc(16, -2, 16, 0, Math.PI * 2);
      ctx.arc(0, -16, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(-8, -18, 10, 0, Math.PI * 2);
      ctx.arc(8, -14, 11, 0, Math.PI * 2);
      ctx.fill();

      // Highlight berries
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-12, -10, 4.5, 4.5);
      ctx.fillRect(12, -6, 4.5, 4.5);
      ctx.fillRect(-2, -22, 4.5, 4.5);

      const isHighlighted =
        !this.sequence &&
        this.canThrow() &&
        ((this.isDragging && this.hoveredBushIdx === idx) ||
          (!this.isDragging && this.hoveringBushIdx === idx));

      if (isHighlighted) {
        // Glowing animated ring around bush
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, -6, 40, 0, Math.PI * 2);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.font = "bold 11px 'Chakra Petch', sans-serif";
        ctx.textAlign = "center";
        const label = bush.name || `Bush ${idx + 1}`;
        const labelW = ctx.measureText(label).width + 16;
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.fillRect(-labelW / 2, -62, labelW, 20);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-labelW / 2, -62, labelW, 20);
        ctx.fillStyle = "#fde047";
        ctx.fillText(label, 0, -48);
      }
      ctx.restore();
    }

    _drawBaitToken(ctx, x, y, baitId, rot = 0, scale = 1) {
      const pal = BAIT_COLORS[baitId] || BAIT_COLORS.berry;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);

      // Outer glow
      ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();

      // Bait main body
      ctx.fillStyle = pal.main;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();

      // Shiny highlight
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(-3.5, -3.5, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Leaf
      ctx.fillStyle = pal.leaf;
      ctx.beginPath();
      ctx.ellipse(4, -11, 6, 3, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawLaunchPadAndAim(ctx) {
      const sx = this.launchOrigin.rx * this.width;
      const sy = this.launchOrigin.ry * this.height;

      // Wooden launch stump
      ctx.fillStyle = "#78350f";
      ctx.fillRect(sx - 14, sy + 2, 28, 14);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(sx - 16, sy, 32, 6);

      if (!this.sequence && this.canThrow()) {
        this._drawBaitToken(
          ctx,
          sx,
          sy - 10,
          this.getBaitId(),
          Math.sin(this.time * 0.08) * 0.12,
          1.05
        );
      }

      const previewBushIdx = this.isDragging
        ? this.hoveredBushIdx
        : !this.sequence && this.canThrow()
        ? this.hoveringBushIdx
        : null;

      if (previewBushIdx !== null && this.bushes[previewBushIdx]) {
        const target = this.bushes[previewBushIdx];
        const tx = target.rx * this.width;
        const ty = target.ry * this.height - 10;

        ctx.save();
        for (let i = 1; i <= 14; i += 1) {
          const t = i / 15;
          const pt = this._parabolicPoint(t, sx, sy - 10, tx, ty);
          const pulse = (Math.sin(this.time * 0.15 - i * 0.4) + 1) * 0.5;
          const dotSize = 2.5 + pulse * 2.2;
          ctx.fillStyle = `rgba(250, 204, 21, ${(0.95 - t * 0.35).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, dotSize, 0, Math.PI * 2);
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
      const sy = this.launchOrigin.ry * this.height - 10;
      const tx = target.rx * this.width;
      const ty = target.ry * this.height - 10;

      if (this.sequence.phase === "arc") {
        const duration = this.sequence.flightDuration || 440;
        const t = Math.min(1, (now - this.sequence.startTime) / duration);
        const pt = this._parabolicPoint(t, sx, sy, tx, ty);
        const rColor =
          RAINBOW_COLORS[
            Math.floor(t * RAINBOW_COLORS.length * 2) % RAINBOW_COLORS.length
          ];

        // Smooth sparkling comet tail
        for (let k = 0; k < 2; k += 1) {
          this.particles.push({
            kind: "spark",
            x: pt.x + (Math.random() - 0.5) * 6,
            y: pt.y + (Math.random() - 0.5) * 6,
            vx: -0.3 + (Math.random() - 0.5) * 0.5,
            vy: 0.2 + (Math.random() - 0.5) * 0.4,
            gravity: 0,
            size: 3.5,
            color: rColor,
            life: 1,
            decay: 0.05,
          });
        }

        // Fast playful spin on bait
        this._drawBaitToken(
          ctx,
          pt.x,
          pt.y,
          this.sequence.baitId,
          t * Math.PI * 6,
          1.2
        );
      } else if (this.sequence.phase === "rustle") {
        if (now - this.sequence.lastAlertAt > 220) {
          this.sequence.lastAlertAt = now;
          this._spawnAlertSymbol(tx, ty, Math.random() > 0.4 ? "!" : "?");
          this._spawnLeaves(tx, ty);
        }
      } else if (this.sequence.phase === "beam") {
        const t = Math.min(1, (now - this.sequence.startTime) / 460);
        const pal =
          RARITY_PALETTES[this.sequence.rarity] || RARITY_PALETTES.Common;
        const beamW = 52 + Math.sin(t * Math.PI) * 36;
        const grad = ctx.createLinearGradient(
          tx - beamW / 2,
          0,
          tx + beamW / 2,
          0
        );
        grad.addColorStop(0, "transparent");
        grad.addColorStop(0.5, pal.beam);
        grad.addColorStop(1, "transparent");

        ctx.save();
        // Rarity color flash across meadow
        ctx.fillStyle = pal.flash;
        ctx.globalAlpha = Math.max(0, 1 - t * 1.2);
        ctx.fillRect(0, 0, this.width, this.height);

        // Radiant sky beam
        ctx.globalAlpha = 0.88 * (1 - t * 0.25);
        ctx.fillStyle = grad;
        ctx.fillRect(tx - beamW / 2, 0, beamW, ty + 12);

        // Creature pop-out leaping jump reveal!
        const jumpY = ty - Math.sin(t * Math.PI) * 44;
        ctx.globalAlpha = Math.min(1, t * 1.5);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(tx, jumpY, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.beam;
        ctx.beginPath();
        ctx.arc(tx, jumpY, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText("★", tx, jumpY + 5);

        ctx.restore();
      }
    }

    _updateAndDrawParticles(ctx) {
      // 1. Fireflies
      this.fireflies.forEach((f) => {
        f.x = (f.x + f.vx + 1) % 1;
        f.y += f.vy;
        if (f.y < 0.18 || f.y > 0.82) f.vy *= -1;
        const alpha =
          0.3 + 0.7 * (0.5 + 0.5 * Math.sin(this.time * 0.07 + f.phase));
        ctx.fillStyle = `rgba(250, 204, 21, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x * this.width, f.y * this.height, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Butterflies fluttering across grove
      this.butterflies.forEach((b) => {
        b.x = (b.x + b.vx) % 1;
        const by = b.y * this.height + Math.sin(this.time * 0.08 + b.phase) * 8;
        const flap = Math.sin(this.time * 0.25 + b.phase);
        ctx.save();
        ctx.translate(b.x * this.width, by);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(-3, 0, 4, 3 * Math.abs(flap), -0.3, 0, Math.PI * 2);
        ctx.ellipse(3, 0, 4, 3 * Math.abs(flap), 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 3. Dynamic particles
      this.particles = this.particles.filter((p) => p.life > 0);
      this.particles.forEach((p) => {
        p.x += p.vx || 0;
        p.y += p.vy || 0;
        p.vy = (p.vy || 0) + (p.gravity || 0);
        p.life -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);

        if (p.kind === "ring") {
          const currentSize = p.size + (1 - p.life) * (p.maxSize - p.size);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.5 * p.life;
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentSize, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === "symbol") {
          ctx.font = "bold 15px 'Press Start 2P', monospace";
          ctx.fillStyle = p.color;
          ctx.textAlign = "center";
          ctx.fillText(p.text, p.x, p.y);
        } else if (p.kind === "confetti" || p.kind === "leaf") {
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot || 0) + (1 - p.life) * 4);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        } else {
          // spark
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
