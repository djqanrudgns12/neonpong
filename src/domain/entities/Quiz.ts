export interface Quiz {
  id: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  question: string;
  answer: string;
}

export interface GameSession {
  score: number;
  hintsLeft: number;
  currentQuestionIndex: number;
  combo: number;
  isGameOver: boolean;
}
