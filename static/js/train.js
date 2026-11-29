(() => {
  "use strict";

  class TrainScenery {
    constructor(canvas, { getMode }) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.getMode = getMode; // returns "running" | "paused" | "idle" | "startled"

      this.width = 720;
      this.height = 290;
      this.scrollX = 0;
      this.time = 0;
      this.speed = 0.35;

      this.clouds = Array.from({ length: 7 }, (_, i) => ({
        x: i * 140 + Math.random() * 60,
        y: 26 + (i % 3) * 24,
        w: 64 + (i % 3) * 26,
        speed: 0.18 + (i % 3) * 0.08,
      }));

      this.petals = Array.from({ length: 22 }, () => ({
        x: Math.random() * 800,
        y: Math.random() * 280,
        vx: -0.6 - Math.random() * 0.8,
        vy: 0.35 + Math.random() * 0.55,
        size: 3 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
      }));

      this.fireflies = Array.from({ length: 16 }, () => ({
        x: Math.random(),
        y: 0.32 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        speed: 0.03 + Math.random() * 0.04,
      }));

      this.trees = Array.from({ length: 9 }, (_, i) => ({
        x: i * 115,
        type: i % 3 === 0 ? "cherry" : "emerald",
        scale: 0.85 + (i % 3) * 0.14,
      }));

      this._resize();
      window.addEventListener("resize", () => this._resize());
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

    _drawSky(ctx, w, h) {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
      sky.addColorStop(0, "#1d4ed8");
      sky.addColorStop(0.45, "#7c3aed");
      sky.addColorStop(0.8, "#f43f5e");
      sky.addColorStop(1, "#fb923c");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Glowing sunset sun
      const sunX = w * 0.76;
      const sunY = h * 0.44;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 82);
      sunGlow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
      sunGlow.addColorStop(0.35, "rgba(251, 191, 36, 0.48)");
      sunGlow.addColorStop(1, "rgba(244, 63, 94, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 82, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    _drawClouds(ctx, w) {
      this.clouds.forEach((c) => {
        c.x -= c.speed * (0.3 + this.speed * 0.7);
        if (c.x + c.w < -40) {
          c.x = w + 60;
        }
        ctx.fillStyle = "rgba(255, 241, 242, 0.28)";
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.w * 0.28, 0, Math.PI * 2);
        ctx.arc(c.x + c.w * 0.26, c.y - 8, c.w * 0.34, 0, Math.PI * 2);
        ctx.arc(c.x + c.w * 0.54, c.y, c.w * 0.26, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    _drawParallaxMountains(ctx, w, h) {
      const offset = (this.scrollX * 0.16) % 240;
      ctx.fillStyle = "rgba(49, 46, 129, 0.72)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.75);
      for (let x = -240; x <= w + 240; x += 120) {
        const px = x - offset;
        const peak = h * (0.38 + (Math.abs(Math.round(x / 120)) % 2) * 0.09);
        ctx.lineTo(px + 60, peak);
        ctx.lineTo(px + 120, h * 0.68);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    }

    _drawBridgeAndHills(ctx, w, h) {
      // Rolling emerald hills
      const hillOffset = (this.scrollX * 0.42) % 320;
      const hillGrad = ctx.createLinearGradient(0, h * 0.56, 0, h);
      hillGrad.addColorStop(0, "#10b981");
      hillGrad.addColorStop(1, "#047857");
      ctx.fillStyle = hillGrad;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = -320; x <= w + 320; x += 160) {
        const hx = x - hillOffset;
        ctx.quadraticCurveTo(hx + 80, h * 0.52, hx + 160, h * 0.68);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Distant viaduct bridge arches
      const bridgeOffset = (this.scrollX * 0.65) % 180;
      ctx.fillStyle = "rgba(30, 27, 75, 0.55)";
      ctx.fillRect(0, h * 0.72, w, 6);
      for (let x = -180; x <= w + 180; x += 90) {
        const bx = x - bridgeOffset;
        ctx.fillRect(bx, h * 0.74, 12, h * 0.26);
      }

      // Foreground lush meadow strip
      const fgGrad = ctx.createLinearGradient(0, h * 0.78, 0, h);
      fgGrad.addColorStop(0, "#059669");
      fgGrad.addColorStop(1, "#064e3b");
      ctx.fillStyle = fgGrad;
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
    }

    _drawTrees(ctx, w, h) {
      const span = this.trees.length * 115;
      this.trees.forEach((t) => {
        t.x -= this.speed * 1.45;
        if (t.x < -70) t.x += span;

        const tx = t.x;
        const ty = h * 0.81;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.scale(t.scale, t.scale);

        // Trunk
        ctx.fillStyle = "#78350f";
        ctx.fillRect(-5, -24, 10, 26);

        // Canopy
        ctx.fillStyle = t.type === "cherry" ? "#fb7185" : "#34d399";
        ctx.beginPath();
        ctx.arc(0, -34, 22, 0, Math.PI * 2);
        ctx.arc(-14, -24, 15, 0, Math.PI * 2);
        ctx.arc(14, -24, 15, 0, Math.PI * 2);
        ctx.fill();

        if (t.type === "cherry") {
          ctx.fillStyle = "#fbcfe8";
          ctx.beginPath();
          ctx.arc(-5, -38, 8, 0, Math.PI * 2);
          ctx.arc(8, -32, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    }

    _drawPetalsAndFireflies(ctx, w, h) {
      // Cherry blossom petals
      this.petals.forEach((p) => {
        p.x += p.vx * (0.4 + this.speed * 0.85);
        p.y += p.vy;
        p.rot += 0.03;
        if (p.x < -10) p.x = w + 10;
        if (p.y > h) {
          p.y = -8;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = "rgba(251, 207, 232, 0.85)";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Glowing fireflies
      this.fireflies.forEach((f) => {
        const alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(this.time * f.speed + f.phase));
        const fx = ((f.x * w - this.scrollX * 0.35) % w + w) % w;
        const fy = f.y * h + Math.sin(this.time * 0.04 + f.phase) * 6;
        ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    _loop() {
      this.time += 1;
      const mode = this.getMode ? this.getMode() : "idle";
      const targetSpeed =
        mode === "running" ? 2.4 : mode === "startled" ? 0.0 : 0.35;
      this.speed += (targetSpeed - this.speed) * 0.06;
      this.scrollX += this.speed;

      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (w > 0 && h > 0) {
        this._drawSky(ctx, w, h);
        this._drawClouds(ctx, w);
        this._drawParallaxMountains(ctx, w, h);
        this._drawBridgeAndHills(ctx, w, h);
        this._drawTrees(ctx, w, h);
        this._drawPetalsAndFireflies(ctx, w, h);
      }
      requestAnimationFrame(() => this._loop());
    }
  }

  window.TrainScenery = TrainScenery;
})();
