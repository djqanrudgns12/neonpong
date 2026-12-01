import type { Quiz } from '../domain/entities/Quiz';
import type { QuizRepository } from '../domain/repositories/QuizRepository';
import quizzesData from './quizzes.json';

export class LocalQuizRepository implements QuizRepository {
  async getAllQuizzes(): Promise<Quiz[]> {
    return quizzesData.quizzes as Quiz[];
  }

  async getRandomQuizzes(count: number, difficulty: 'beginner' | 'intermediate' | 'advanced'): Promise<Quiz[]> {
    const quizzes = quizzesData.quizzes.filter(q => q.difficulty === difficulty) as Quiz[];
    for (let i = quizzes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [quizzes[i], quizzes[j]] = [quizzes[j], quizzes[i]];
    }
    return quizzes.slice(0, count);
  }
}
