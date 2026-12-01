import React, { useEffect, useRef } from 'react';
import { PhysicsEngine, FIELD_WIDTH, FIELD_HEIGHT, PADDLE_HEIGHT } from '../domain/PhysicsEngine';
import type { ShopItem } from '../domain/types';

interface NeonCanvasProps {
  getPhysics: () => PhysicsEngine;
  tableSkin: ShopItem;
  paddleSkin: ShopItem;
  trailSkin: ShopItem;
  crtEnabled: boolean;
}

export const NeonCanvas: React.FC<NeonCanvasProps> = ({
  getPhysics,
  tableSkin,
  paddleSkin,
  trailSkin,
  crtEnabled
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const physics = getPhysics();

    let animId: number;

    const render = () => {
      const currentRallyCount = physics.rallyCount;
      // ==========================================
      // 1. Cyber Arena Background Gradient (100% Fixed & Still)
      // ==========================================
      const tableStyle = tableSkin.style;
      const grad = ctx.createRadialGradient(
        FIELD_WIDTH / 2, FIELD_HEIGHT / 2, 80,
        FIELD_WIDTH / 2, FIELD_HEIGHT / 2, FIELD_WIDTH * 0.75
      );
      grad.addColorStop(0, tableStyle.secondaryColor || '#121235');
      grad.addColorStop(1, tableStyle.primaryColor || '#050512');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);

      // ==========================================
      // 2. Deep Space Stars (Ambient Starfield)
      // ==========================================
      ctx.save();
      for (const star of physics.stars) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = star.alpha;
        ctx.shadowColor = tableStyle.glowColor;
        ctx.shadowBlur = 4;
        ctx.fill();
      }
      ctx.restore();

      // ==========================================
      // 3. Audio-Reactive Ground Visualizer (Top & Bottom Walls)
      // ==========================================
      ctx.save();
      const numBars = 38;
      const barSpacing = FIELD_WIDTH / numBars;
      const waveTime = Date.now() * 0.004;
      ctx.fillStyle = tableStyle.glowColor || '#00f3ff';
      ctx.shadowColor = tableStyle.glowColor;
      ctx.shadowBlur = 8;

      for (let i = 0; i < numBars; i++) {
        const wave = Math.sin(waveTime + i * 0.35) * 0.5 + 0.5;
        const barHeight = 8 + wave * (16 + Math.min(currentRallyCount * 2.5, 30));
        const barX = i * barSpacing + 4;

        ctx.globalAlpha = 0.2 + wave * 0.3;
        // Top wall EQ bar
        ctx.fillRect(barX, 20, barSpacing - 8, barHeight);
        // Bottom wall EQ bar
        ctx.fillRect(barX, FIELD_HEIGHT - 20 - barHeight, barSpacing - 8, barHeight);
      }
      ctx.restore();

      // ==========================================
      // 4. Retro Cyber Grid Lines with Pulse
      // ==========================================
      ctx.save();
      const pulse = 0.08 + Math.sin(Date.now() * 0.003) * 0.03;
      ctx.strokeStyle = tableStyle.glowColor || '#00f3ff';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = pulse + Math.min(currentRallyCount * 0.015, 0.25);

      const gridSize = 64;
      for (let x = 0; x <= FIELD_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, FIELD_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= FIELD_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(FIELD_WIDTH, y);
        ctx.stroke();
      }

      // Center Divider Net (Dynamic glowing laser beam)
      ctx.setLineDash([22, 14]);
      ctx.lineWidth = 4.5;
      ctx.globalAlpha = 0.5 + Math.min(currentRallyCount * 0.03, 0.4);
      ctx.shadowColor = tableStyle.glowColor;
      ctx.shadowBlur = tableStyle.glowStrength || 12;
      ctx.beginPath();
      ctx.moveTo(FIELD_WIDTH / 2, 0);
      ctx.lineTo(FIELD_WIDTH / 2, FIELD_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Outer Glowing Arena Border
      ctx.save();
      ctx.strokeStyle = tableStyle.glowColor;
      ctx.shadowColor = tableStyle.glowColor;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, FIELD_WIDTH - 40, FIELD_HEIGHT - 40);
      ctx.restore();

      // ==========================================
      // 5. Shockwave Distortion Rings
      // ==========================================
      ctx.save();
      for (const sw of physics.shockwaves) {
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = sw.width;
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 20;
        ctx.stroke();
      }
      ctx.restore();

      // ==========================================
      // 6. Ball Trail (Plasma Ribbon & Dual-Helix Spiral)
      // ==========================================
      const trailStyle = trailSkin.style;
      const isSupercharged = currentRallyCount >= 6;
      const isSpecial = physics.isSpecialBall;
      const trail = physics.ball.trail;
      const now = Date.now();

      ctx.save();
      if (isSpecial && trail.length >= 2) {
        // --- A. Continuous Iridescent Plasma Ribbon Body ---
        ctx.beginPath();
        // Top edge of ribbon
        for (let i = 0; i < trail.length; i++) {
          const t = trail[i];
          const next = trail[Math.min(i + 1, trail.length - 1)];
          const dx = next.x - t.x;
          const dy = next.y - t.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const prog = 1 - (i / trail.length);
          const width = prog * 24 + 3;
          const px = t.x + nx * width;
          const py = t.y + ny * width;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        // Bottom edge backwards
        for (let i = trail.length - 1; i >= 0; i--) {
          const t = trail[i];
          const next = trail[Math.min(i + 1, trail.length - 1)];
          const dx = next.x - t.x;
          const dy = next.y - t.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const prog = 1 - (i / trail.length);
          const width = prog * 24 + 3;
          ctx.lineTo(t.x - nx * width, t.y - ny * width);
        }
        ctx.closePath();

        const head = trail[0];
        const tail = trail[trail.length - 1];
        const ribbonGrad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
        ribbonGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        ribbonGrad.addColorStop(0.2, 'rgba(0, 255, 255, 0.85)');
        ribbonGrad.addColorStop(0.55, 'rgba(255, 0, 170, 0.7)');
        ribbonGrad.addColorStop(0.85, 'rgba(120, 0, 255, 0.35)');
        ribbonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = ribbonGrad;
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 35;
        ctx.fill();

        // Inner white-hot laser core ribbon
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const t = trail[i];
          const next = trail[Math.min(i + 1, trail.length - 1)];
          const dx = next.x - t.x;
          const dy = next.y - t.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const prog = 1 - (i / trail.length);
          const width = prog * 8 + 1.5;
          const px = t.x + nx * width;
          const py = t.y + ny * width;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let i = trail.length - 1; i >= 0; i--) {
          const t = trail[i];
          const next = trail[Math.min(i + 1, trail.length - 1)];
          const dx = next.x - t.x;
          const dy = next.y - t.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const prog = 1 - (i / trail.length);
          const width = prog * 8 + 1.5;
          ctx.lineTo(t.x - nx * width, t.y - ny * width);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 18;
        ctx.fill();

        // --- B. Double-Helix Spiraling Energy Strands ---
        // Helix 1 (Cyan #00ffff)
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const t = trail[i];
          const next = trail[Math.min(i + 1, trail.length - 1)];
          const dx = next.x - t.x;
          const dy = next.y - t.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const prog = 1 - (i / trail.length);
          const phase = now * 0.022 + i * 0.38;
          const wave = Math.sin(phase) * (26 * prog);
          const hx = t.x + nx * wave;
          const hy = t.y + ny * wave;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 20;
        ctx.globalAlpha = 0.95;
        ctx.stroke();

        // Helix 2 (Magenta-Gold #ff00aa / #ffea00)
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const t = trail[i];
          const next = trail[Math.min(i + 1, trail.length - 1)];
          const dx = next.x - t.x;
          const dy = next.y - t.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const prog = 1 - (i / trail.length);
          const phase = now * 0.022 + i * 0.38 + Math.PI; // Counter-phase
          const wave = Math.sin(phase) * (26 * prog);
          const hx = t.x + nx * wave;
          const hy = t.y + ny * wave;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.strokeStyle = '#ff00aa';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#ff00aa';
        ctx.shadowBlur = 20;
        ctx.globalAlpha = 0.95;
        ctx.stroke();

        // Glowing node beads at wave crests
        for (let i = 0; i < trail.length; i += 3) {
          const t = trail[i];
          const next = trail[Math.min(i + 1, trail.length - 1)];
          const dx = next.x - t.x;
          const dy = next.y - t.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const prog = 1 - (i / trail.length);
          const phase = now * 0.022 + i * 0.38;
          const wave = Math.sin(phase) * (26 * prog);

          ctx.beginPath();
          ctx.arc(t.x + nx * wave, t.y + ny * wave, 4.0 * prog, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = '#00ffff';
          ctx.shadowBlur = 14;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(t.x - nx * wave, t.y - ny * wave, 4.0 * prog, 0, Math.PI * 2);
          ctx.fillStyle = '#ffea00';
          ctx.shadowColor = '#ffea00';
          ctx.shadowBlur = 14;
          ctx.fill();
        }
      } else {
        // Standard or Supercharged comet trail
        for (let i = trail.length - 1; i >= 0; i--) {
          const t = trail[i];
          const progress = 1 - (i / trail.length);

          ctx.beginPath();
          ctx.arc(t.x, t.y, t.radius * progress, 0, Math.PI * 2);

          const trailColor = isSupercharged
            ? `hsl(${(now * 0.4 + i * 20) % 360}, 100%, 65%)`
            : trailStyle.primaryColor;

          ctx.fillStyle = trailColor;
          ctx.globalAlpha = t.alpha * (0.4 + progress * 0.55);
          ctx.shadowColor = isSupercharged ? '#ff0055' : trailStyle.glowColor;
          ctx.shadowBlur = trailStyle.glowStrength * (1 + progress);
          ctx.fill();
        }
      }
      ctx.restore();

      // ==========================================
      // 7. Ball Core & Supercharge / Special Visuals
      // ==========================================
      ctx.save();
      const ball = physics.ball;

      if (isSpecial) {
        // --- 1. Hypersonic Mach Shock Cones trailing behind ball ---
        const ballAngle = Math.atan2(ball.vy, ball.vx);
        const backAngle = ballAngle + Math.PI;

        ctx.save();
        ctx.translate(ball.x, ball.y);
        ctx.rotate(backAngle);

        const coneColors = ['#00ffff', '#ffffff', '#ff00aa', '#ffea00'];
        for (let c = 1; c <= 4; c++) {
          const coneDist = c * 24;
          const coneWidth = c * 30;
          ctx.beginPath();
          ctx.moveTo(coneDist, -coneWidth);
          ctx.quadraticCurveTo(coneDist - 14, 0, coneDist, coneWidth);
          ctx.strokeStyle = coneColors[c - 1];
          ctx.lineWidth = 3.2 - c * 0.5;
          ctx.shadowColor = coneColors[c - 1];
          ctx.shadowBlur = 22;
          ctx.globalAlpha = 0.88 - c * 0.15;
          ctx.stroke();
        }
        ctx.restore();

        // --- 2. Rotating Tri-Axial Gyro Tech Rings ---
        ctx.save();
        ctx.translate(ball.x, ball.y);
        const ringRot = now * 0.003;

        // Ring 1 (Cyan)
        ctx.save();
        ctx.rotate(ringRot);
        ctx.beginPath();
        ctx.ellipse(0, 0, ball.radius * 2.8, ball.radius * 1.1, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 18;
        ctx.stroke();
        const beadAngle1 = now * 0.008;
        ctx.beginPath();
        ctx.arc(Math.cos(beadAngle1) * ball.radius * 2.8, Math.sin(beadAngle1) * ball.radius * 1.1, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.restore();

        // Ring 2 (Magenta / Violet)
        ctx.save();
        ctx.rotate(-ringRot * 1.3 + Math.PI / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, ball.radius * 2.5, ball.radius * 0.95, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#ff00aa';
        ctx.lineWidth = 2.0;
        ctx.shadowColor = '#ff00aa';
        ctx.shadowBlur = 18;
        ctx.stroke();
        const beadAngle2 = -now * 0.009;
        ctx.beginPath();
        ctx.arc(Math.cos(beadAngle2) * ball.radius * 2.5, Math.sin(beadAngle2) * ball.radius * 0.95, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = '#ffea00';
        ctx.shadowColor = '#ffea00';
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.restore();

        // Ring 3 (Golden Outer Halo)
        ctx.save();
        ctx.rotate(ringRot * 0.7 - Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, 0, ball.radius * 3.2, ball.radius * 1.25, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffea00';
        ctx.lineWidth = 1.8;
        ctx.shadowColor = '#ffea00';
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.restore();

        ctx.restore();

        // --- 3. Anamorphic Cinematic Lens Flare & 8-point Diamond Starburst ---
        ctx.save();
        ctx.translate(ball.x, ball.y);

        // Long horizontal anamorphic streak (cyan/white)
        const streakGrad = ctx.createLinearGradient(-180, 0, 180, 0);
        streakGrad.addColorStop(0, 'rgba(0, 255, 255, 0)');
        streakGrad.addColorStop(0.35, 'rgba(0, 255, 255, 0.5)');
        streakGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
        streakGrad.addColorStop(0.65, 'rgba(0, 255, 255, 0.5)');
        streakGrad.addColorStop(1, 'rgba(0, 255, 255, 0)');
        ctx.fillStyle = streakGrad;
        ctx.fillRect(-180, -3, 360, 6);

        // Rotating 8-point Diamond Starburst Flare
        const starRot = now * 0.004;
        ctx.rotate(starRot);
        const starFlareGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 85);
        starFlareGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        starFlareGrad.addColorStop(0.3, 'rgba(255, 235, 0, 0.85)');
        starFlareGrad.addColorStop(0.65, 'rgba(255, 0, 140, 0.45)');
        starFlareGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        const rOuter = 85;
        const rInner = 10;
        for (let p = 0; p < 8; p++) {
          const ang = p * (Math.PI / 4);
          const isRay = p % 2 === 0;
          const rad = isRay ? rOuter : rInner;
          if (p === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fillStyle = starFlareGrad;
        ctx.shadowColor = '#ffea00';
        ctx.shadowBlur = 30;
        ctx.fill();

        ctx.restore();

        // --- 4. Radiant Solar Corona & Solid Core ---
        const auraRadius = ball.radius * 2.8;
        const auraGrad = ctx.createRadialGradient(ball.x, ball.y, 4, ball.x, ball.y, auraRadius);
        auraGrad.addColorStop(0, '#ffffff');
        auraGrad.addColorStop(0.35, '#ffea00');
        auraGrad.addColorStop(0.7, '#ff0055');
        auraGrad.addColorStop(1, 'transparent');

        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, auraRadius, 0, Math.PI * 2);
        ctx.fill();

        // Solid Ball Core
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius * 1.35, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 60;
        ctx.fill();

        // Prismatic Lightning Arcs around ball
        ctx.strokeStyle = '#ffea00';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        const arcCount = 10;
        for (let a = 0; a < arcCount; a++) {
          const ang = (now * 0.035) + (a * (Math.PI * 2 / arcCount));
          const r1 = ball.radius * 1.2;
          const r2 = ball.radius * (2.4 + Math.random() * 0.5);
          ctx.moveTo(ball.x + Math.cos(ang) * r1, ball.y + Math.sin(ang) * r1);
          ctx.lineTo(ball.x + Math.cos(ang + 0.35) * r2, ball.y + Math.sin(ang + 0.35) * r2);
        }
        ctx.stroke();
      } else {
        // Normal / Supercharged Ball Core
        const auraRadius = ball.radius * (isSupercharged ? 1.7 : 1.3);
        const auraGrad = ctx.createRadialGradient(ball.x, ball.y, 4, ball.x, ball.y, auraRadius);
        auraGrad.addColorStop(0, '#ffffff');
        auraGrad.addColorStop(0.4, isSupercharged ? '#ff007f' : trailStyle.glowColor);
        auraGrad.addColorStop(0.8, isSupercharged ? '#ff0055' : trailStyle.glowColor);
        auraGrad.addColorStop(1, 'transparent');

        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, auraRadius, 0, Math.PI * 2);
        ctx.fill();

        // Solid Ball Core
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = isSupercharged ? '#ffea00' : trailStyle.glowColor;
        ctx.shadowBlur = 25 + Math.min(currentRallyCount * 2, 35);
        ctx.fill();

        // Supercharged Lightning Sparks around ball
        if (isSupercharged) {
          ctx.strokeStyle = '#ffff00';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          const arcCount = 4;
          for (let a = 0; a < arcCount; a++) {
            const ang = (now * 0.015) + (a * (Math.PI * 2 / arcCount));
            const r1 = ball.radius * 1.1;
            const r2 = ball.radius * (1.6 + Math.random() * 0.4);
            ctx.moveTo(ball.x + Math.cos(ang) * r1, ball.y + Math.sin(ang) * r1);
            ctx.lineTo(ball.x + Math.cos(ang + 0.35) * r2, ball.y + Math.sin(ang + 0.35) * r2);
          }
          ctx.stroke();
        }
      }
      ctx.restore();

      // ==========================================
      // 8. Robust & Fixed Paddles (Zero Disappearing Guarantee)
      // ==========================================
      const renderPaddleShape = (
        px: number,
        py: number,
        w: number,
        h: number,
        r: number
      ) => {
        const safeR = Math.min(r, Math.floor(w / 2) - 1);
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(px, py, w, h, safeR);
        } else {
          ctx.moveTo(px + safeR, py);
          ctx.arcTo(px + w, py, px + w, py + h, safeR);
          ctx.arcTo(px + w, py + h, px, py + h, safeR);
          ctx.arcTo(px, py + h, px, py, safeR);
          ctx.arcTo(px, py, px + w, py, safeR);
          ctx.closePath();
        }
      };

      // --- Left Paddle (P1) ---
      const p1 = physics.p1;
      const safeP1Y = Number.isFinite(p1.y) ? p1.y : (FIELD_HEIGHT - PADDLE_HEIGHT) / 2;
      const paddleStyle = paddleSkin.style;
      const p1BaseColor = paddleStyle.primaryColor || '#00f3ff';
      const p1GlowColor = paddleStyle.glowColor || '#00f3ff';
      const p1GlowStrength = Number.isFinite(paddleStyle.glowStrength) ? paddleStyle.glowStrength : 15;

      // P1 Ghosts
      ctx.save();
      for (const ghost of physics.p1Ghosts) {
        if (!Number.isFinite(ghost.y) || ghost.alpha <= 0.03) continue;
        ctx.fillStyle = p1BaseColor;
        ctx.globalAlpha = Math.max(0, Math.min(1, ghost.alpha * 0.35));
        renderPaddleShape(p1.x, ghost.y, p1.width, p1.height, 8);
        ctx.fill();
      }
      ctx.restore();

      // P1 Special Attack Flaming Lightning Aura
      if (physics.p1SpecialArmed) {
        ctx.save();
        const pulse = Math.sin(Date.now() * 0.015) * 0.2 + 0.8;
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 35 * pulse;
        renderPaddleShape(p1.x - 4, safeP1Y - 4, p1.width + 8, p1.height + 8, 12);
        ctx.stroke();

        // Fiery electrical sparks erupting
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let s = 0; s < 4; s++) {
          const sy = safeP1Y + Math.random() * p1.height;
          ctx.moveTo(p1.x + p1.width, sy);
          ctx.lineTo(p1.x + p1.width + 12 + Math.random() * 18, sy + (Math.random() - 0.5) * 16);
        }
        ctx.stroke();
        ctx.restore();
      }

      // P1 Main Body
      ctx.save();
      ctx.globalAlpha = 1.0;
      const isP1Flashing = Number.isFinite(physics.p1Flash) && physics.p1Flash > 0.1;
      ctx.fillStyle = physics.p1SpecialArmed ? '#00ffff' : isP1Flashing ? '#ffffff' : p1BaseColor;
      ctx.shadowColor = physics.p1SpecialArmed ? '#00ffff' : p1GlowColor;
      ctx.shadowBlur = (physics.p1SpecialArmed ? 35 : p1GlowStrength) + (isP1Flashing ? 25 : 0);
      renderPaddleShape(p1.x, safeP1Y, p1.width, p1.height, 8);
      ctx.fill();

      // P1 Core Neon Strip
      ctx.shadowBlur = 0;
      ctx.fillStyle = isP1Flashing ? '#ffffff' : (paddleStyle.secondaryColor || '#ffffff');
      renderPaddleShape(p1.x + 6, safeP1Y + 12, p1.width - 12, p1.height - 24, 4);
      ctx.fill();

      // P1 Chamfered Cyberpunk Cap Accents
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(p1.x + 4, safeP1Y + 4, p1.width - 8, 3);
      ctx.fillRect(p1.x + 4, safeP1Y + p1.height - 7, p1.width - 8, 3);
      ctx.restore();

      // --- Right Paddle (P2 / AI) ---
      const p2 = physics.p2;
      const safeP2Y = Number.isFinite(p2.y) ? p2.y : (FIELD_HEIGHT - PADDLE_HEIGHT) / 2;
      const p2Color = '#ff007f';
      const p2Glow = '#ff00aa';

      // P2 Ghosts
      ctx.save();
      for (const ghost of physics.p2Ghosts) {
        if (!Number.isFinite(ghost.y) || ghost.alpha <= 0.03) continue;
        ctx.fillStyle = p2Color;
        ctx.globalAlpha = Math.max(0, Math.min(1, ghost.alpha * 0.35));
        renderPaddleShape(p2.x, ghost.y, p2.width, p2.height, 8);
        ctx.fill();
      }
      ctx.restore();

      // P2 Special Attack Flaming Lightning Aura
      if (physics.p2SpecialArmed) {
        ctx.save();
        const pulse = Math.sin(Date.now() * 0.015) * 0.2 + 0.8;
        ctx.strokeStyle = '#ff007f';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#ff00aa';
        ctx.shadowBlur = 35 * pulse;
        renderPaddleShape(p2.x - 4, safeP2Y - 4, p2.width + 8, p2.height + 8, 12);
        ctx.stroke();

        // Fiery electrical sparks erupting
        ctx.strokeStyle = '#ffea00';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let s = 0; s < 4; s++) {
          const sy = safeP2Y + Math.random() * p2.height;
          ctx.moveTo(p2.x, sy);
          ctx.lineTo(p2.x - 12 - Math.random() * 18, sy + (Math.random() - 0.5) * 16);
        }
        ctx.stroke();
        ctx.restore();
      }

      // P2 Main Body
      ctx.save();
      ctx.globalAlpha = 1.0;
      const isP2Flashing = Number.isFinite(physics.p2Flash) && physics.p2Flash > 0.1;
      ctx.fillStyle = physics.p2SpecialArmed ? '#ff00aa' : isP2Flashing ? '#ffffff' : p2Color;
      ctx.shadowColor = physics.p2SpecialArmed ? '#ff007f' : p2Glow;
      ctx.shadowBlur = (physics.p2SpecialArmed ? 35 : 20) + (isP2Flashing ? 25 : 0);
      renderPaddleShape(p2.x, safeP2Y, p2.width, p2.height, 8);
      ctx.fill();

      // P2 Core Neon Strip
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      renderPaddleShape(p2.x + 6, safeP2Y + 12, p2.width - 12, p2.height - 24, 4);
      ctx.fill();

      // P2 Chamfered Cyberpunk Cap Accents
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(p2.x + 4, safeP2Y + 4, p2.width - 8, 3);
      ctx.fillRect(p2.x + 4, safeP2Y + p2.height - 7, p2.width - 8, 3);
      ctx.restore();

      // ==========================================
      // 9. Dynamic Impact Sparks & Embers
      // ==========================================
      ctx.save();
      for (const p of physics.particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14;

        if (p.isStar) {
          // Render twinkling 4-point diamond star
          const starSize = p.size * (0.35 + p.life * 0.85);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.beginPath();
          ctx.moveTo(0, -starSize * 2.0);
          ctx.quadraticCurveTo(0, 0, starSize * 2.0, 0);
          ctx.quadraticCurveTo(0, 0, 0, starSize * 2.0);
          ctx.quadraticCurveTo(0, 0, -starSize * 2.0, 0);
          ctx.quadraticCurveTo(0, 0, 0, -starSize * 2.0);
          ctx.closePath();
          ctx.fill();

          // Bright pure white center point
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, starSize * 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.3 + p.life * 0.7), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // ==========================================
      // 10. Floating Hype Combo Callout Texts
      // ==========================================
      ctx.save();
      for (const ft of physics.floatingTexts) {
        ctx.font = `900 ${Math.round(44 * ft.scale)}px 'Black Han Sans', 'Russo One', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = Math.max(0, ft.alpha);
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 22;
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);

        // Core white highlight
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 ${Math.round(40 * ft.scale)}px 'Black Han Sans', 'Russo One', sans-serif`;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.restore();

      // ==========================================
      // 11. CRT Scanline & Curved Glass Vignette
      // ==========================================
      if (crtEnabled) {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 8, 16, 0.10)';
        for (let y = 0; y < FIELD_HEIGHT; y += 4) {
          ctx.fillRect(0, y, FIELD_WIDTH, 2);
        }

        const vignette = ctx.createRadialGradient(
          FIELD_WIDTH / 2, FIELD_HEIGHT / 2, FIELD_WIDTH * 0.35,
          FIELD_WIDTH / 2, FIELD_HEIGHT / 2, FIELD_WIDTH * 0.68
        );
        vignette.addColorStop(0, 'rgba(0,0,0,0)');
        vignette.addColorStop(1, 'rgba(0,0,0,0.72)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [getPhysics, tableSkin, paddleSkin, trailSkin, crtEnabled]);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-black select-none">
      <canvas
        ref={canvasRef}
        width={FIELD_WIDTH}
        height={FIELD_HEIGHT}
        className="w-full h-full max-h-screen object-contain shadow-2xl rounded-2xl transition-all"
        style={{
          boxShadow: `0 0 70px ${tableSkin.style.glowColor}50`
        }}
      />
    </div>
  );
};
