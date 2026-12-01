import type { Quiz } from '../entities/Quiz';

export interface QuizRepository {
  getAllQuizzes(): Promise<Quiz[]>;
  getRandomQuizzes(count: number, difficulty: 'beginner' | 'intermediate' | 'advanced'): Promise<Quiz[]>;
}
