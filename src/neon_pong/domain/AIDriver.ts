import type { BallState, PaddleState, GameMode } from './types';
import { FIELD_WIDTH, FIELD_HEIGHT } from './PhysicsEngine';

export class AIDriver {
  private targetY: number = FIELD_HEIGHT / 2;
  private lastCalculationTime: number = 0;
  private noiseOffset: number = 0;

  constructor() {}

  update(
    ball: BallState,
    aiPaddle: PaddleState,
    mode: GameMode,
    now: number
  ): -1 | 0 | 1 {
    if (mode === 'LOCAL_PVP') {
      return 0; // human player 2
    }

    const isEasy = mode === 'AI_EASY';
    const isNormal = mode === 'AI_NORMAL';
    const isHard = mode === 'AI_HARD';

    const calculationInterval = isEasy ? 220 : isNormal ? 100 : 20;

    // AI logic update
    if (now - this.lastCalculationTime > calculationInterval) {
      this.lastCalculationTime = now;

      // When ball is moving away from AI (to the left)
      if (ball.vx <= 0) {
        // Return to center slowly
        this.targetY = FIELD_HEIGHT / 2;
        this.noiseOffset = 0;
      } else {
        // Ball is coming towards AI
        if (isEasy) {
          // React only when ball crosses half court
          if (ball.x > FIELD_WIDTH * 0.45) {
            this.noiseOffset = (Math.random() - 0.5) * 120;
            this.targetY = ball.y + this.noiseOffset;
          } else {
            this.targetY = FIELD_HEIGHT / 2;
          }
        } else if (isNormal) {
          this.noiseOffset = (Math.random() - 0.5) * 50;
          this.targetY = ball.y + this.noiseOffset;
        } else if (isHard) {
          // Predictive trajectory simulation
          this.targetY = this.predictBallY(ball, aiPaddle.x);
          // Hard AI intentionally tries to hit with top or bottom third for extreme angles
          const cornerOffset = Math.sin(now * 0.005) * 40;
          this.targetY += cornerOffset;
        }
      }
    }

    // Move AI paddle towards targetY
    const paddleCenter = aiPaddle.y + aiPaddle.height / 2;
    const deadzone = isHard ? 6 : isNormal ? 15 : 25;
    const diff = this.targetY - paddleCenter;

    if (Math.abs(diff) < deadzone) {
      return 0;
    }
    return diff > 0 ? 1 : -1;
  }

  private predictBallY(ball: BallState, paddleX: number): number {
    if (ball.vx <= 0) return FIELD_HEIGHT / 2;

    const timeToIntercept = (paddleX - ball.x) / ball.vx;
    if (timeToIntercept <= 0) return ball.y;

    let simY = ball.y + ball.vy * timeToIntercept;
    const playableHeight = FIELD_HEIGHT - 40;

    // Simulate wall bounces using reflection math
    simY = ((simY - 20) % (2 * playableHeight) + 2 * playableHeight) % (2 * playableHeight);
    if (simY > playableHeight) {
      simY = 2 * playableHeight - simY;
    }
    return simY + 20;
  }
}
