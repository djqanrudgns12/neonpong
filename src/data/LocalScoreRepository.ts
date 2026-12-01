import type { ScoreRepository } from '../domain/repositories/ScoreRepository';

const HIGH_SCORE_KEY = 'trivia_high_score';

export class LocalScoreRepository implements ScoreRepository {
  async getHighScore(): Promise<number> {
    try {
      const score = localStorage.getItem(HIGH_SCORE_KEY);
      const parsed = score ? parseInt(score, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    } catch {
      return 0;
    }
  }

  async saveHighScore(score: number): Promise<void> {
    try {
      const currentHighScore = await this.getHighScore();
      if (score > currentHighScore) {
        localStorage.setItem(HIGH_SCORE_KEY, score.toString());
      }
    } catch (e) {
      console.warn('Failed to save high score local cache:', e);
    }
  }
}
