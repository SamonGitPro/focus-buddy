(() => {
  "use strict";

  // ─── Biome Station Definitions ────────────────────────────────────────────────
  const BIOMES = [
    {
      id: "emerald_meadow",
      name: "Emerald Meadow",
      level: 1,
      icon: "🌿",
      desc: "Lush forest & wildflower glade",
      drawSky(ctx, w, h) {
        const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
        sky.addColorStop(0, "#1d4ed8");
        sky.addColorStop(0.45, "#7c3aed");
        sky.addColorStop(0.8, "#f43f5e");
        sky.addColorStop(1, "#fb923c");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        const sunX = w * 0.76, sunY = h * 0.38;
        const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 80);
        sunGlow.addColorStop(0, "rgba(254,240,138,0.95)");
        sunGlow.addColorStop(0.4, "rgba(251,191,36,0.4)");
        sunGlow.addColorStop(1, "rgba(244,63,94,0)");
        ctx.fillStyle = sunGlow;
        ctx.beginPath(); ctx.arc(sunX, sunY, 80, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(sunX, sunY, 22, 0, Math.PI * 2); ctx.fill();
      },
      drawTerrain(ctx, w, h, scrollX) {
        const mo = (scrollX * 0.16) % 240;
        ctx.fillStyle = "rgba(49,46,129,0.72)";
        ctx.beginPath(); ctx.moveTo(0, h * 0.75);
        for (let x = -240; x <= w + 240; x += 120) {
          const px = x - mo;
          ctx.lineTo(px + 60, h * (0.38 + (Math.abs(Math.round(x/120)) % 2) * 0.09));
          ctx.lineTo(px + 120, h * 0.68);
        }
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
        const ho = (scrollX * 0.42) % 320;
        const hillGrad = ctx.createLinearGradient(0, h * 0.56, 0, h);
        hillGrad.addColorStop(0, "#10b981"); hillGrad.addColorStop(1, "#047857");
        ctx.fillStyle = hillGrad; ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = -320; x <= w + 320; x += 160) {
          const hx = x - ho;
          ctx.quadraticCurveTo(hx + 80, h * 0.52, hx + 160, h * 0.68);
        }
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        const bo = (scrollX * 0.65) % 180;
        ctx.fillStyle = "rgba(30,27,75,0.55)";
        ctx.fillRect(0, h * 0.72, w, 6);
        for (let x = -180; x <= w + 180; x += 90) ctx.fillRect(x - bo, h * 0.74, 12, h * 0.26);
        const fg = ctx.createLinearGradient(0, h * 0.78, 0, h);
        fg.addColorStop(0, "#059669"); fg.addColorStop(1, "#064e3b");
        ctx.fillStyle = fg; ctx.fillRect(0, h * 0.8, w, h * 0.2);
      },
      treeFill: ["#fb7185", "#34d399"],
      particles: "petals",
    },
    {
      id: "frostpeak_tundra",
      name: "Frostpeak Tundra",
      level: 2,
      icon: "❄️",
      desc: "Crisp snowy peaks & ice crystals",
      drawSky(ctx, w, h, time) {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#0c1445");
        sky.addColorStop(0.5, "#1e3a5f");
        sky.addColorStop(1, "#4a7fa5");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(224,242,254,0.95)";
        ctx.beginPath(); ctx.arc(w * 0.72, h * 0.28, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0c1445";
        ctx.beginPath(); ctx.arc(w * 0.76, h * 0.26, 22, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 28; i++) {
          const sx = ((i * 137 + 23) % w);
          const sy = h * 0.04 + ((i * 59) % (h * 0.42));
          const alpha = 0.4 + 0.5 * Math.sin(time * 0.04 + i * 0.7);
          ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(sx, sy, 1 + (i % 3) * 0.5, 0, Math.PI * 2); ctx.fill();
        }
      },
      drawTerrain(ctx, w, h, scrollX) {
        const po = (scrollX * 0.18) % 280;
        ctx.fillStyle = "rgba(100,130,180,0.65)";
        ctx.beginPath(); ctx.moveTo(0, h * 0.78);
        for (let x = -280; x <= w + 280; x += 140) {
          const px = x - po;
          ctx.lineTo(px + 70, h * (0.32 + (Math.abs(Math.round(x/140)) % 2) * 0.12));
          ctx.lineTo(px + 140, h * 0.72);
        }
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(224,242,254,0.88)";
        ctx.beginPath(); ctx.moveTo(0, h * 0.78);
        for (let x = -280; x <= w + 280; x += 140) {
          const px = x - po;
          const pk = h * (0.32 + (Math.abs(Math.round(x/140)) % 2) * 0.12);
          ctx.lineTo(px + 70, pk);
          ctx.lineTo(px + 95, pk + h * 0.07);
          ctx.lineTo(px + 45, pk + h * 0.07);
          ctx.lineTo(px + 70, pk);
          ctx.lineTo(px + 140, h * 0.72);
        }
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
        const ice = ctx.createLinearGradient(0, h * 0.78, 0, h);
        ice.addColorStop(0, "#bfdbfe"); ice.addColorStop(0.3, "#93c5fd"); ice.addColorStop(1, "#1e3a5f");
        ctx.fillStyle = ice; ctx.fillRect(0, h * 0.78, w, h * 0.22);
        ctx.strokeStyle = "rgba(147,197,253,0.4)"; ctx.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
          const cx = ((i * 113 - scrollX * 0.5) % (w + 60) + w + 60) % (w + 60) - 30;
          ctx.beginPath(); ctx.moveTo(cx, h * 0.82); ctx.lineTo(cx + 20, h * 0.9); ctx.lineTo(cx - 10, h); ctx.stroke();
        }
      },
      treeFill: ["#bfdbfe", "#a5f3fc"],
      particles: "snowflakes",
    },
    {
      id: "magma_caldera",
      name: "Magma Caldera",
      level: 3,
      icon: "🌋",
      desc: "Volcanic rivers & obsidian peaks",
      drawSky(ctx, w, h) {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#1a0a00");
        sky.addColorStop(0.4, "#7c1d0a");
        sky.addColorStop(0.75, "#c2410c");
        sky.addColorStop(1, "#ea580c");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        const glow = ctx.createRadialGradient(w * 0.5, h, 10, w * 0.5, h, h * 0.9);
        glow.addColorStop(0, "rgba(251,146,60,0.55)");
        glow.addColorStop(0.5, "rgba(239,68,68,0.28)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
      },
      drawTerrain(ctx, w, h, scrollX) {
        const vo = (scrollX * 0.2) % 300;
        ctx.fillStyle = "#1c0f05";
        ctx.beginPath(); ctx.moveTo(0, h * 0.8);
        for (let x = -300; x <= w + 300; x += 150) {
          const px = x - vo;
          ctx.lineTo(px + 75, h * (0.28 + (Math.abs(Math.round(x/150)) % 2) * 0.14));
          ctx.lineTo(px + 150, h * 0.75);
        }
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
        const lo = (scrollX * 0.6) % 200;
        for (let i = 0; i < 4; i++) {
          const lx = ((i * 180 - lo) % (w + 100) + w + 100) % (w + 100) - 50;
          const lavaG = ctx.createLinearGradient(lx, h * 0.72, lx, h);
          lavaG.addColorStop(0, "#f97316"); lavaG.addColorStop(0.5, "#ef4444"); lavaG.addColorStop(1, "#7f1d1d");
          ctx.fillStyle = lavaG; ctx.fillRect(lx, h * 0.72, 18, h * 0.28);
        }
        const ground = ctx.createLinearGradient(0, h * 0.75, 0, h);
        ground.addColorStop(0, "#431407"); ground.addColorStop(0.4, "#1c0a05"); ground.addColorStop(1, "#000000");
        ctx.fillStyle = ground; ctx.fillRect(0, h * 0.78, w, h * 0.22);
        for (let i = 0; i < 5; i++) {
          const px = ((i * 157 - scrollX * 0.4) % (w + 80) + w + 80) % (w + 80) - 40;
          const poolG = ctx.createRadialGradient(px, h * 0.9, 2, px, h * 0.9, 24);
          poolG.addColorStop(0, "#fb923c"); poolG.addColorStop(0.5, "#ef4444"); poolG.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = poolG;
          ctx.beginPath(); ctx.ellipse(px, h * 0.9, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
        }
      },
      treeFill: ["#ef4444", "#f97316"],
      particles: "embers",
    },
    {
      id: "starlight_nebula",
      name: "Starlight Nebula",
      level: 4,
      icon: "🌌",
      desc: "Cosmic crystals & aurora arenas",
      drawSky(ctx, w, h, time) {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#020617");
        sky.addColorStop(0.35, "#1e1b4b");
        sky.addColorStop(0.7, "#312e81");
        sky.addColorStop(1, "#4c1d95");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        const neb1 = ctx.createRadialGradient(w * 0.3, h * 0.3, 10, w * 0.3, h * 0.3, 180);
        neb1.addColorStop(0, "rgba(139,92,246,0.35)"); neb1.addColorStop(0.5, "rgba(59,130,246,0.18)"); neb1.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = neb1; ctx.fillRect(0, 0, w, h);
        const neb2 = ctx.createRadialGradient(w * 0.75, h * 0.5, 10, w * 0.75, h * 0.5, 140);
        neb2.addColorStop(0, "rgba(236,72,153,0.3)"); neb2.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = neb2; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) {
          const sx = ((i * 137 + 11) % w);
          const sy = ((i * 97 + 7) % (h * 0.85));
          const alpha = 0.3 + 0.6 * Math.sin(time * 0.05 + i * 1.4);
          ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(sx, sy, 0.8 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
        }
      },
      drawTerrain(ctx, w, h, scrollX) {
        const co = (scrollX * 0.22) % 260;
        ctx.fillStyle = "rgba(109,40,217,0.6)";
        ctx.beginPath(); ctx.moveTo(0, h * 0.82);
        for (let x = -260; x <= w + 260; x += 130) {
          const px = x - co;
          const pk = h * (0.3 + (Math.abs(Math.round(x/130)) % 3) * 0.1);
          ctx.lineTo(px + 55, pk); ctx.lineTo(px + 75, pk + h * 0.04); ctx.lineTo(px + 130, h * 0.76);
        }
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(167,139,250,0.55)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, h * 0.82);
        for (let x = -260; x <= w + 260; x += 130) {
          const px = x - co;
          ctx.lineTo(px + 55, h * (0.3 + (Math.abs(Math.round(x/130)) % 3) * 0.1));
          ctx.lineTo(px + 130, h * 0.76);
        }
        ctx.stroke();
        const ground = ctx.createLinearGradient(0, h * 0.78, 0, h);
        ground.addColorStop(0, "#1e1b4b"); ground.addColorStop(0.4, "#0f0a2a"); ground.addColorStop(1, "#000000");
        ctx.fillStyle = ground; ctx.fillRect(0, h * 0.8, w, h * 0.2);
        for (let i = 0; i < 6; i++) {
          const fcx = ((i * 193 - scrollX * 0.35) % (w + 60) + w + 60) % (w + 60) - 30;
          const fcy = h * (0.5 + (i % 3) * 0.1);
          const alpha = 0.3 + 0.4 * Math.sin(scrollX * 0.01 + i);
          ctx.fillStyle = `rgba(167,139,250,${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(fcx, fcy - 14); ctx.lineTo(fcx + 7, fcy); ctx.lineTo(fcx, fcy + 10); ctx.lineTo(fcx - 7, fcy); ctx.closePath(); ctx.fill();
        }
      },
      treeFill: ["#a78bfa", "#c084fc"],
      particles: "stardust",
    },
  ];

  // ─── Train Scenery Class ──────────────────────────────────────────────────────
  class TrainScenery {
    constructor(canvas, { getMode, getLevel, getBiomeId }) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.getMode = getMode;
      this.getLevel = getLevel || (() => 1);
      this.getBiomeId = getBiomeId || (() => null);

      this.width = 720;
      this.height = 290;
      this.scrollX = 0;
      this.time = 0;
      this.speed = 0.35;
      this._rafId = null;
      this._hidden = false;

      this.clouds = Array.from({ length: 7 }, (_, i) => ({
        x: i * 140 + Math.random() * 60,
        y: 26 + (i % 3) * 24,
        w: 64 + (i % 3) * 26,
        speed: 0.18 + (i % 3) * 0.08,
      }));

      this.particles = Array.from({ length: 24 }, () => ({
        x: Math.random() * 800,
        y: Math.random() * 280,
        vx: -0.5 - Math.random() * 0.8,
        vy: 0.3 + Math.random() * 0.5,
        size: 2.5 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        phase: Math.random() * Math.PI * 2,
      }));

      this.trees = Array.from({ length: 9 }, (_, i) => ({
        x: i * 115,
        type: i % 2 === 0 ? "a" : "b",
        scale: 0.85 + (i % 3) * 0.14,
      }));

      this._resize();
      window.addEventListener("resize", () => this._resize());
      // GPU savings: pause when tab hidden
      document.addEventListener("visibilitychange", () => {
        this._hidden = document.hidden;
        if (!this._hidden && this._rafId === null) this._loop();
      });
      this._loop();
    }

    _resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = Math.round(this.width * dpr);
        this.canvas.height = Math.round(this.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    _currentBiome() {
      const lv = Math.max(1, Number(this.getLevel()) || 1);
      const unlocked = BIOMES.filter(b => lv >= b.level);
      const selectedId = this.getBiomeId ? this.getBiomeId() : null;
      if (selectedId) {
        const match = unlocked.find(b => b.id === selectedId);
        if (match) return match;
      }
      return unlocked[unlocked.length - 1] || BIOMES[0];
    }

    _drawClouds(ctx, w, biome) {
      if (biome.id === "starlight_nebula") return;
      const isFrost = biome.id === "frostpeak_tundra";
      this.clouds.forEach((c) => {
        c.x -= c.speed * (0.3 + this.speed * 0.7);
        if (c.x + c.w < -40) c.x = w + 60;
        ctx.fillStyle = isFrost ? "rgba(224,242,254,0.42)" : "rgba(255,241,242,0.28)";
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.w * 0.28, 0, Math.PI * 2);
        ctx.arc(c.x + c.w * 0.26, c.y - 8, c.w * 0.34, 0, Math.PI * 2);
        ctx.arc(c.x + c.w * 0.54, c.y, c.w * 0.26, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    _drawTrees(ctx, w, h, biome) {
      const span = this.trees.length * 115;
      const [col1, col2] = biome.treeFill;
      this.trees.forEach((t) => {
        t.x -= this.speed * 1.45;
        if (t.x < -70) t.x += span;
        ctx.save();
        ctx.translate(t.x, h * 0.81);
        ctx.scale(t.scale, t.scale);
        if (biome.id === "magma_caldera") {
          ctx.fillStyle = "#1c0f05";
          ctx.beginPath();
          ctx.moveTo(0, 2); ctx.lineTo(-8, -40); ctx.lineTo(0, -32); ctx.lineTo(8, -48); ctx.lineTo(16, -38); ctx.lineTo(22, -24);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = t.type === "a" ? col1 : col2;
          ctx.globalAlpha = 0.5;
          ctx.beginPath(); ctx.moveTo(-8, -40); ctx.lineTo(0, -32); ctx.lineTo(8, -48); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 1;
        } else if (biome.id === "starlight_nebula") {
          ctx.fillStyle = "rgba(109,40,217,0.5)"; ctx.fillRect(-5, -32, 10, 36);
          ctx.fillStyle = t.type === "a" ? col1 : col2;
          ctx.beginPath();
          ctx.moveTo(0, -38); ctx.lineTo(-10, -28); ctx.lineTo(-8, -20); ctx.lineTo(8, -20); ctx.lineTo(10, -28); ctx.closePath(); ctx.fill();
        } else if (biome.id === "frostpeak_tundra") {
          ctx.fillStyle = "#1e3a5f"; ctx.fillRect(-4, -22, 8, 26);
          ctx.fillStyle = "#1a4731";
          for (let layer = 0; layer < 3; layer++) {
            const ly = -24 - layer * 12, lw = 18 - layer * 4;
            ctx.beginPath(); ctx.moveTo(0, ly - 10); ctx.lineTo(-lw, ly); ctx.lineTo(lw, ly); ctx.closePath(); ctx.fill();
          }
          ctx.fillStyle = t.type === "a" ? col1 : col2; ctx.globalAlpha = 0.7;
          for (let layer = 0; layer < 3; layer++) {
            const ly = -24 - layer * 12, lw = 10 - layer * 2;
            ctx.beginPath(); ctx.moveTo(0, ly - 10); ctx.lineTo(-lw, ly - 2); ctx.lineTo(lw, ly - 2); ctx.closePath(); ctx.fill();
          }
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = "#78350f"; ctx.fillRect(-5, -24, 10, 26);
          ctx.fillStyle = t.type === "a" ? "#fb7185" : "#34d399";
          ctx.beginPath(); ctx.arc(0, -34, 22, 0, Math.PI * 2); ctx.arc(-14, -24, 15, 0, Math.PI * 2); ctx.arc(14, -24, 15, 0, Math.PI * 2); ctx.fill();
          if (t.type === "a") {
            ctx.fillStyle = "#fbcfe8";
            ctx.beginPath(); ctx.arc(-5, -38, 8, 0, Math.PI * 2); ctx.arc(8, -32, 7, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      });
    }

    _drawParticles(ctx, w, h, biome) {
      this.particles.forEach((p) => {
        if (biome.id === "magma_caldera") {
          p.vy = -Math.abs(p.vy) - 0.15; // embers drift up
        } else {
          p.vy = Math.abs(p.vy);
        }
        p.x += p.vx * (0.4 + this.speed * 0.85);
        p.y += p.vy;
        p.rot += 0.03;
        if (p.x < -10) p.x = w + 10;
        if (p.y > h) { p.y = -8; p.x = Math.random() * w; }
        if (p.y < -12) { p.y = h + 5; p.x = Math.random() * w; }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (biome.id === "frostpeak_tundra") {
          ctx.strokeStyle = "rgba(224,242,254,0.75)"; ctx.lineWidth = 1;
          for (let arm = 0; arm < 6; arm++) {
            ctx.save(); ctx.rotate((arm * Math.PI) / 3);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -p.size * 1.4); ctx.stroke(); ctx.restore();
          }
        } else if (biome.id === "magma_caldera") {
          const alpha = 0.6 + 0.4 * Math.sin(this.time * 0.1 + p.phase);
          ctx.fillStyle = `rgba(251,146,60,${alpha.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2); ctx.fill();
        } else if (biome.id === "starlight_nebula") {
          const alpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(this.time * 0.07 + p.phase));
          ctx.fillStyle = `rgba(167,139,250,${alpha.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.8).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(0, 0, p.size * 0.2, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = "rgba(251,207,232,0.85)";
          ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
    }

    _drawBiomeLabel(ctx, w, biome) {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      const lw = 160, lh = 22, ly = 10, lx = w - 10 - lw;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(lx, ly, lw, lh, 7);
      else ctx.rect(lx, ly, lw, lh);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 10px 'Chakra Petch', sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`${biome.icon} ${biome.name}`, w - 14, ly + 15);
      ctx.restore();
    }

    _loop() {
      if (this._hidden) { this._rafId = null; return; }
      this.time += 1;
      const mode = this.getMode ? this.getMode() : "idle";
      const targetSpeed = mode === "running" ? 2.4 : mode === "startled" ? 0.0 : 0.35;
      this.speed += (targetSpeed - this.speed) * 0.06;
      this.scrollX += this.speed;

      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (w > 0 && h > 0) {
        const biome = this._currentBiome();
        biome.drawSky(ctx, w, h, this.time);
        this._drawClouds(ctx, w, biome);
        biome.drawTerrain(ctx, w, h, this.scrollX);
        this._drawTrees(ctx, w, h, biome);
        this._drawParticles(ctx, w, h, biome);
        this._drawBiomeLabel(ctx, w, biome);
      }
      this._rafId = requestAnimationFrame(() => this._loop());
    }
  }

  window.BIOME_STATIONS = BIOMES;
  window.TrainScenery = TrainScenery;
})();
