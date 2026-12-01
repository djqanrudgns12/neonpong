export interface ScoreRepository {
  getHighScore(): Promise<number>;
  saveHighScore(score: number): Promise<void>;
}
