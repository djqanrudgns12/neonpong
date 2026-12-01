import type { BallState, PaddleState, Particle } from './types';
import { sweepAABB } from './SweptAABB';

export const FIELD_WIDTH = 1920;
export const FIELD_HEIGHT = 1080;
export const PADDLE_WIDTH = 28;
export const PADDLE_HEIGHT = 175;
export const BALL_RADIUS = 15;

export const INITIAL_BALL_SPEED = 820;
export const MAX_BALL_SPEED = 2500;
export const SPEED_INCREMENT = 1.055; // 5.5% acceleration per hit
export const PADDLE_SPEED = 950;
export const MAX_BOUNCE_ANGLE = Math.PI / 2.8; // ~64 degrees

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  width: number;
}

export interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  alpha: number;
  scale: number;
  color: string;
  vy: number;
}

export interface StarParticle {
  x: number;
  y: number;
  speed: number;
  size: number;
  alpha: number;
}

export interface PaddleGhost {
  y: number;
  alpha: number;
}

export interface PhysicsCollisionEvent {
  type: 'PADDLE_HIT' | 'WALL_HIT' | 'GOAL_P1' | 'GOAL_P2';
  x: number;
  y: number;
  pitchMultiplier?: number;
  isSupercharged?: boolean;
  isSpecialSmash?: boolean;
  smashPlayer?: 'P1' | 'P2';
}

export class PhysicsEngine {
  ball: BallState;
  p1: PaddleState;
  p2: PaddleState;
  particles: Particle[] = [];
  shockwaves: Shockwave[] = [];
  floatingTexts: FloatingText[] = [];
  stars: StarParticle[] = [];

  // Special Attack states
  p1SpecialArmed = false;
  p2SpecialArmed = false;
  isSpecialBall = false;
  specialBallColor = '#ffea00';

  // Rally Counters (owned by engine to avoid mutating React state)
  rallyCount = 0;
  maxRallyCount = 0;

  // Paddle Motion Blur Ghosts
  p1Ghosts: PaddleGhost[] = [];
  p2Ghosts: PaddleGhost[] = [];

  // Screen shake & Glitch
  shakeIntensity = 0;
  cameraShakeX = 0;
  cameraShakeY = 0;
  glitchIntensity = 0;

  // Paddle Squash & Flash reaction
  p1Flash = 0;
  p2Flash = 0;
  p1ScaleX = 1;
  p2ScaleX = 1;

  private textIdCounter = 0;

  constructor() {
    this.ball = this.createDefaultBall();
    this.p1 = this.createDefaultPaddle(80);
    this.p2 = this.createDefaultPaddle(FIELD_WIDTH - 80 - PADDLE_WIDTH);
    this.initStars();
  }

  resetForNewMatch() {
    this.ball = this.createDefaultBall();
    this.p1 = this.createDefaultPaddle(80);
    this.p2 = this.createDefaultPaddle(FIELD_WIDTH - 80 - PADDLE_WIDTH);
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.p1SpecialArmed = false;
    this.p2SpecialArmed = false;
    this.isSpecialBall = false;
    this.specialBallColor = '#ffea00';
    this.rallyCount = 0;
    this.maxRallyCount = 0;
    this.p1Ghosts = [];
    this.p2Ghosts = [];
    this.shakeIntensity = 0;
    this.cameraShakeX = 0;
    this.cameraShakeY = 0;
    this.glitchIntensity = 0;
    this.p1Flash = 0;
    this.p2Flash = 0;
    this.p1ScaleX = 1;
    this.p2ScaleX = 1;
  }

  private initStars() {
    this.stars = [];
    for (let i = 0; i < 55; i++) {
      this.stars.push({
        x: Math.random() * FIELD_WIDTH,
        y: Math.random() * FIELD_HEIGHT,
        speed: Math.random() * 45 + 15,
        size: Math.random() * 2.8 + 1,
        alpha: Math.random() * 0.65 + 0.2
      });
    }
  }

  createDefaultBall(): BallState {
    return {
      x: FIELD_WIDTH / 2,
      y: FIELD_HEIGHT / 2,
      radius: BALL_RADIUS,
      vx: 0,
      vy: 0,
      speed: INITIAL_BALL_SPEED,
      trail: []
    };
  }

  createDefaultPaddle(x: number): PaddleState {
    return {
      x,
      y: (FIELD_HEIGHT - PADDLE_HEIGHT) / 2,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT,
      vy: 0,
      speed: PADDLE_SPEED
    };
  }

  resetBall(servingToPlayer: 1 | 2 = 1) {
    this.isSpecialBall = false;
    this.rallyCount = 0;
    const angle = (Math.random() * 0.5 - 0.25);
    const direction = servingToPlayer === 1 ? -1 : 1;
    this.ball = {
      x: FIELD_WIDTH / 2,
      y: FIELD_HEIGHT / 2,
      radius: BALL_RADIUS,
      vx: Math.cos(angle) * INITIAL_BALL_SPEED * direction,
      vy: Math.sin(angle) * INITIAL_BALL_SPEED,
      speed: INITIAL_BALL_SPEED,
      trail: []
    };

    this.spawnShockwave(FIELD_WIDTH / 2, FIELD_HEIGHT / 2, '#00f3ff', 140);
    this.addFloatingText('SERVE!', FIELD_WIDTH / 2, FIELD_HEIGHT / 2 - 60, '#00f3ff');
  }

  spawnShockwave(x: number, y: number, color: string, maxRadius = 170) {
    this.shockwaves.push({
      x,
      y,
      radius: 10,
      maxRadius,
      alpha: 1.0,
      color,
      width: 5
    });
  }

  addFloatingText(text: string, x: number, y: number, color = '#ffff00') {
    this.floatingTexts.push({
      id: this.textIdCounter++,
      text,
      x,
      y,
      alpha: 1.0,
      scale: 1.45,
      color,
      vy: -95
    });
  }

  spawnHitParticles(x: number, y: number, color: string, count = 26, speedMult = 1.0) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 600 + 220) * speedMult;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        maxLife: Math.random() * 0.45 + 0.25,
        size: Math.random() * 5.5 + 2,
        color
      });
    }
  }

  // Sparkling stardust and prism embers along Special Ball trajectory
  spawnSpecialStardust(x: number, y: number) {
    const palette = ['#00ffff', '#ffea00', '#ff00aa', '#ffffff', '#00f3ff', '#ff33aa', '#ffd700'];
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 280 + 70;
      const color = palette[Math.floor(Math.random() * palette.length)];
      this.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed - this.ball.vx * 0.08,
        vy: Math.sin(angle) * speed - this.ball.vy * 0.08,
        life: 1.0,
        maxLife: Math.random() * 0.45 + 0.2,
        size: Math.random() * 6.5 + 3,
        color,
        isStar: true
      });
    }
  }

  triggerShake(_intensity: number) {
    void _intensity;
    // Disabled: Screen remains completely stable and still
    this.shakeIntensity = 0;
    this.cameraShakeX = 0;
    this.cameraShakeY = 0;
  }

  triggerGlitch(_intensity = 0.8) {
    void _intensity;
    // Disabled: Screen remains completely stable and still
    this.glitchIntensity = 0;
  }

  updateVisualEffects(dt: number) {
    // 1. Screen Shake & Glitch decay
    if (this.shakeIntensity > 0) {
      this.cameraShakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
      this.cameraShakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 55);
    } else {
      this.cameraShakeX = 0;
      this.cameraShakeY = 0;
    }

    this.glitchIntensity = Math.max(0, this.glitchIntensity - dt * 4.0);

    // 2. Paddle Flash & Squash recovery (NaN-safe)
    const safeDt = (!Number.isFinite(dt) || dt <= 0) ? 0.016 : Math.min(dt, 0.05);
    this.p1Flash = Number.isFinite(this.p1Flash) ? Math.max(0, this.p1Flash - safeDt * 4.5) : 0;
    this.p2Flash = Number.isFinite(this.p2Flash) ? Math.max(0, this.p2Flash - safeDt * 4.5) : 0;
    this.p1ScaleX = 1;
    this.p2ScaleX = 1;

    // 3. Shockwaves update
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 13);
      sw.alpha -= dt * 2.3;
      if (sw.alpha <= 0 || sw.radius >= sw.maxRadius - 5) {
        this.shockwaves.splice(i, 1);
      }
    }

    // 4. Floating texts update
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.alpha -= dt * 1.5;
      ft.scale = Math.max(1.0, ft.scale - dt * 1.2);
      if (ft.alpha <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // 5. Ambient starfield drift
    for (const star of this.stars) {
      star.x -= star.speed * dt;
      if (star.x < 0) {
        star.x = FIELD_WIDTH;
        star.y = Math.random() * FIELD_HEIGHT;
      }
    }

    // 6. Particles decay & physics
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.93;
      p.vy *= 0.93;
      p.life -= dt / p.maxLife;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  updatePaddles(p1Move: -1 | 0 | 1, p2Move: -1 | 0 | 1, dt: number) {
    const safeDt = (!Number.isFinite(dt) || dt <= 0) ? 0.016 : Math.min(dt, 0.05);

    // Record ghost afterimages before moving (only if finite and actually moving)
    if (Math.abs(p1Move) > 0 && Number.isFinite(this.p1.y)) {
      this.p1Ghosts.unshift({ y: this.p1.y, alpha: 0.55 });
      if (this.p1Ghosts.length > 5) this.p1Ghosts.pop();
    }
    for (let i = 0; i < this.p1Ghosts.length; i++) {
      this.p1Ghosts[i].alpha *= 0.72;
    }
    this.p1Ghosts = this.p1Ghosts.filter(g => Number.isFinite(g.y) && g.alpha > 0.04);

    if (Math.abs(p2Move) > 0 && Number.isFinite(this.p2.y)) {
      this.p2Ghosts.unshift({ y: this.p2.y, alpha: 0.55 });
      if (this.p2Ghosts.length > 5) this.p2Ghosts.pop();
    }
    for (let i = 0; i < this.p2Ghosts.length; i++) {
      this.p2Ghosts[i].alpha *= 0.72;
    }
    this.p2Ghosts = this.p2Ghosts.filter(g => Number.isFinite(g.y) && g.alpha > 0.04);

    // Update P1 position with strict finite bounds
    this.p1.vy = p1Move * this.p1.speed;
    this.p1.y += this.p1.vy * safeDt;
    if (!Number.isFinite(this.p1.y)) {
      this.p1.y = (FIELD_HEIGHT - PADDLE_HEIGHT) / 2;
    }
    this.p1.y = Math.max(20, Math.min(FIELD_HEIGHT - PADDLE_HEIGHT - 20, this.p1.y));

    // Update P2 position with strict finite bounds
    this.p2.vy = p2Move * this.p2.speed;
    this.p2.y += this.p2.vy * safeDt;
    if (!Number.isFinite(this.p2.y)) {
      this.p2.y = (FIELD_HEIGHT - PADDLE_HEIGHT) / 2;
    }
    this.p2.y = Math.max(20, Math.min(FIELD_HEIGHT - PADDLE_HEIGHT - 20, this.p2.y));
  }

  step(dt: number, ballGlowColor = '#00f3ff'): PhysicsCollisionEvent | null {
    this.updateVisualEffects(dt);

    if (dt <= 0) return null;

    let event: PhysicsCollisionEvent | null = null;
    const isSupercharged = this.rallyCount >= 6;

    // 1. Update ball trail with dynamic length (Special Ball has extra long & dense trail)
    const maxTrailLength = this.isSpecialBall ? 50 : isSupercharged ? 24 : 15;
    this.ball.trail.unshift({
      x: this.ball.x,
      y: this.ball.y,
      alpha: 1.0,
      radius: this.ball.radius * (this.isSpecialBall ? 1.5 : isSupercharged ? 1.25 : 1.0)
    });
    if (this.ball.trail.length > maxTrailLength) {
      this.ball.trail.pop();
    }
    const decayFactor = this.isSpecialBall ? 0.96 : 0.88;
    for (let i = 0; i < this.ball.trail.length; i++) {
      this.ball.trail[i].alpha *= decayFactor;
    }

    // Sparkle stardust particles when Special Ball is flying
    if (this.isSpecialBall) {
      this.spawnSpecialStardust(this.ball.x, this.ball.y);
    }

    // Displacement for this frame
    const dx = this.ball.vx * dt;
    const dy = this.ball.vy * dt;

    // Check paddle collision using Swept AABB
    const ballBox = {
      x: this.ball.x - this.ball.radius,
      y: this.ball.y - this.ball.radius,
      w: this.ball.radius * 2,
      h: this.ball.radius * 2
    };

    const isHeadingLeft = this.ball.vx < 0;
    const targetPaddle = isHeadingLeft ? this.p1 : this.p2;
    const paddleBox = {
      x: targetPaddle.x,
      y: targetPaddle.y,
      w: targetPaddle.width,
      h: targetPaddle.height
    };

    const sweep = sweepAABB(ballBox, dx, dy, paddleBox);

    if (sweep.hit && sweep.time >= 0 && sweep.time <= 1.0) {
      // Advance ball to contact point
      this.ball.x += dx * sweep.time;
      this.ball.y += dy * sweep.time;

      // Calculate relative intersection point (-1.0 to +1.0)
      const paddleCenterY = targetPaddle.y + targetPaddle.height / 2;
      const relativeIntersectY = (this.ball.y - paddleCenterY) / (targetPaddle.height / 2);
      const clampedRelativeY = Math.max(-1.0, Math.min(1.0, relativeIntersectY));

      // Calculate bounce angle
      const bounceAngle = clampedRelativeY * MAX_BOUNCE_ANGLE;

      let isSpecialSmash = false;
      let smashPlayer: 'P1' | 'P2' | undefined;

      // Special Attack Trigger (Hyper Sonic Smash!)
      if (isHeadingLeft && this.p1SpecialArmed) {
        this.p1SpecialArmed = false;
        this.isSpecialBall = true;
        this.specialBallColor = '#00f3ff';
        isSpecialSmash = true;
        smashPlayer = 'P1';

        // Super-sonic ball speed (2,400 PX/S!)
        this.ball.speed = 2400;
        this.spawnShockwave(this.ball.x, this.ball.y, '#00ffff', 420);
        this.spawnHitParticles(this.ball.x, this.ball.y, '#00ffff', 55, 2.5);
        this.addFloatingText('🔥 P1 초광속 하이퍼 스매시!!', FIELD_WIDTH / 2, FIELD_HEIGHT / 2 - 100, '#00f3ff');
      } else if (!isHeadingLeft && this.p2SpecialArmed) {
        this.p2SpecialArmed = false;
        this.isSpecialBall = true;
        this.specialBallColor = '#ff007f';
        isSpecialSmash = true;
        smashPlayer = 'P2';

        // Super-sonic ball speed (2,400 PX/S!)
        this.ball.speed = 2400;
        this.spawnShockwave(this.ball.x, this.ball.y, '#ff007f', 420);
        this.spawnHitParticles(this.ball.x, this.ball.y, '#ff007f', 55, 2.5);
        this.addFloatingText('⚡ P2 초광속 하이퍼 스매시!!', FIELD_WIDTH / 2, FIELD_HEIGHT / 2 - 100, '#ff007f');
      } else if (this.isSpecialBall) {
        // Opponent successfully parried the special ball
        this.isSpecialBall = false;
        this.addFloatingText('🛡️ 슈퍼 디펜스 캐치!!', this.ball.x, this.ball.y - 70, '#00ff66');
        this.spawnShockwave(this.ball.x, this.ball.y, '#00ff66', 220);
        this.ball.speed = Math.min(this.ball.speed * SPEED_INCREMENT, MAX_BALL_SPEED);
      } else {
        // Normal speed increase
        this.ball.speed = Math.min(this.ball.speed * SPEED_INCREMENT, MAX_BALL_SPEED);
      }

      // New velocity
      const direction = isHeadingLeft ? 1 : -1;
      this.ball.vx = direction * this.ball.speed * Math.cos(bounceAngle);
      this.ball.vy = this.ball.speed * Math.sin(bounceAngle) + targetPaddle.vy * 0.24;

      // Prevent stickiness
      if (direction > 0) {
        this.ball.x = targetPaddle.x + targetPaddle.width + this.ball.radius + 2;
        this.p1Flash = 1.0;
        this.p1ScaleX = 1.0;
      } else {
        this.ball.x = targetPaddle.x - this.ball.radius - 2;
        this.p2Flash = 1.0;
        this.p2ScaleX = 1.0;
      }

      this.rallyCount++;
      if (this.rallyCount > this.maxRallyCount) {
        this.maxRallyCount = this.rallyCount;
      }

      // Screen shake & Glitch proportional to ball speed & rally count
      const shakePower = Math.min(22, 6 + this.rallyCount * 0.75);
      this.triggerShake(shakePower);
      if (this.rallyCount >= 5) {
        this.triggerGlitch(Math.min(1.0, 0.3 + this.rallyCount * 0.05));
      }

      // Shockwave ring
      const shockColor = isHeadingLeft ? ballGlowColor : '#ff007f';
      this.spawnShockwave(this.ball.x, this.ball.y, shockColor, 180 + this.rallyCount * 6);

      // Sparks
      this.spawnHitParticles(this.ball.x, this.ball.y, shockColor, 28 + this.rallyCount * 2, 1.25);

      // Rally milestone callouts
      if (this.rallyCount === 5) {
        this.addFloatingText('🔥 RALLY COMBO x5!', FIELD_WIDTH / 2, FIELD_HEIGHT / 2 - 80, '#00ff66');
      } else if (this.rallyCount === 10) {
        this.addFloatingText('⚡ HYPER SPEED x10!', FIELD_WIDTH / 2, FIELD_HEIGHT / 2 - 80, '#ffff00');
      } else if (this.rallyCount === 15) {
        this.addFloatingText('💥 MAXIMUM OVERDRIVE x15!', FIELD_WIDTH / 2, FIELD_HEIGHT / 2 - 80, '#ff0055');
      } else if (this.rallyCount >= 20 && this.rallyCount % 5 === 0) {
        this.addFloatingText(`🌟 GODLIKE RALLY x${this.rallyCount}!`, FIELD_WIDTH / 2, FIELD_HEIGHT / 2 - 80, '#ffd700');
      }

      const pitch = Math.min(2.2, 1.0 + (this.rallyCount * 0.06));

      event = {
        type: 'PADDLE_HIT',
        x: this.ball.x,
        y: this.ball.y,
        pitchMultiplier: pitch,
        isSupercharged: this.rallyCount >= 6,
        isSpecialSmash,
        smashPlayer
      };
    } else {
      // Free move
      this.ball.x += dx;
      this.ball.y += dy;
    }

    // 2. Wall Collisions (Top & Bottom)
    if (this.ball.y - this.ball.radius <= 20) {
      this.ball.y = 20 + this.ball.radius;
      this.ball.vy = Math.abs(this.ball.vy);
      this.triggerShake(5);
      this.spawnShockwave(this.ball.x, this.ball.y, '#ffffff', 95);
      this.spawnHitParticles(this.ball.x, this.ball.y, '#ffffff', 16);
      event = { type: 'WALL_HIT', x: this.ball.x, y: this.ball.y };
    } else if (this.ball.y + this.ball.radius >= FIELD_HEIGHT - 20) {
      this.ball.y = FIELD_HEIGHT - 20 - this.ball.radius;
      this.ball.vy = -Math.abs(this.ball.vy);
      this.triggerShake(5);
      this.spawnShockwave(this.ball.x, this.ball.y, '#ffffff', 95);
      this.spawnHitParticles(this.ball.x, this.ball.y, '#ffffff', 16);
      event = { type: 'WALL_HIT', x: this.ball.x, y: this.ball.y };
    }

    // 3. Goal Scoring (Left / Right boundaries) - Big Bang Explosion & Glitch
    if (this.ball.x < -30) {
      // P2 Scores
      this.isSpecialBall = false;
      this.triggerShake(26);
      this.triggerGlitch(1.0);
      this.spawnShockwave(0, this.ball.y, '#ff0055', 380);
      this.spawnHitParticles(20, this.ball.y, '#ff0055', 65, 1.9);
      this.addFloatingText('GOAL!!', FIELD_WIDTH / 2, FIELD_HEIGHT / 2, '#ff0055');
      event = { type: 'GOAL_P2', x: this.ball.x, y: this.ball.y };
    } else if (this.ball.x > FIELD_WIDTH + 30) {
      // P1 Scores
      this.isSpecialBall = false;
      this.triggerShake(26);
      this.triggerGlitch(1.0);
      this.spawnShockwave(FIELD_WIDTH, this.ball.y, '#00f3ff', 380);
      this.spawnHitParticles(FIELD_WIDTH - 20, this.ball.y, '#00f3ff', 65, 1.9);
      this.addFloatingText('GOAL!!', FIELD_WIDTH / 2, FIELD_HEIGHT / 2, '#00f3ff');
      event = { type: 'GOAL_P1', x: this.ball.x, y: this.ball.y };
    }

    return event;
  }
}
