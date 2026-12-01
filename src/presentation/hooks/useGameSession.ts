import { useState, useEffect, useCallback } from 'react';
import type { Quiz } from '../../domain/entities/Quiz';
import { LocalQuizRepository } from '../../data/LocalQuizRepository';
import { LocalScoreRepository } from '../../data/LocalScoreRepository';
import { GameUseCase } from '../../usecases/GameUseCase';
import { LocalUserRepository } from '../../data/LocalUserRepository';
import type { UserData } from '../../domain/repositories/UserRepository';

const quizRepo = new LocalQuizRepository();
const scoreRepo = new LocalScoreRepository();
const userRepo = new LocalUserRepository();

export type GameMode = 'beginner' | 'intermediate' | 'advanced' | null;

export function useGameSession() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [combo, setCombo] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  
  const [highScore, setHighScore] = useState(0);
  const [mode, setMode] = useState<GameMode>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  
  // 상태 표시용 (질문 중, 정답, 오답, 힌트사용 등)
  const [dogState, setDogState] = useState<'idle' | 'correct' | 'wrong' | 'hint' | 'pass'>('idle');
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  
  const [userData, setUserData] = useState<UserData>({ 
    quizCoins: 0, quizPassTickets: 0, quizHintTickets: 0,
    wordCoins: 0, wordPassTickets: 0, wordReviveTickets: 0 
  });

  useEffect(() => {
    scoreRepo.getHighScore().then(setHighScore);
    userRepo.getUserData().then(setUserData);
  }, []);

  const finishGame = useCallback(async () => {
    setIsGameOver(true);
    setDogState('idle');
    const finalScore = score + (dogState === 'correct' || dogState === 'pass' ? 1 : 0);
    const newHighScore = Math.max(highScore, finalScore);
    await scoreRepo.saveHighScore(newHighScore);
    setHighScore(newHighScore);
  }, [highScore, score, dogState]);

  const moveToNext = useCallback(() => {
    setTimeout(() => {
      if (currentIndex + 1 < quizzes.length) {
        setCurrentIndex(prev => prev + 1);
        setDogState('idle');
        if (mode === 'intermediate') setTimeLeft(30);
        if (mode === 'advanced') setTimeLeft(15);
      } else {
        void finishGame();
      }
    }, 1500);
  }, [currentIndex, finishGame, mode, quizzes.length]);

  const handleTimeout = useCallback(() => {
    setDogState('wrong');
    setCombo(0);
    setHintMessage(null);
    moveToNext();
  }, [moveToNext]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (mode && mode !== 'beginner' && !isGameOver && quizzes.length > 0 && dogState === 'idle') {
      if (timeLeft > 0) {
        timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
      } else {
        timer = setTimeout(() => handleTimeout(), 0);
      }
    }
    return () => clearTimeout(timer);
  }, [timeLeft, mode, isGameOver, quizzes, dogState, handleTimeout]);

  const startGame = async (selectedMode: GameMode) => {
    const randomQuizzes = await quizRepo.getRandomQuizzes(20, selectedMode!);
    setQuizzes(randomQuizzes);
    setCurrentIndex(0);
    setScore(0);
    setCombo(0);
    setIsGameOver(false);
    setMode(selectedMode);
    
    if (selectedMode === 'beginner') {
      setHintsLeft(3);
      setTimeLeft(0);
    } else if (selectedMode === 'intermediate') {
      setHintsLeft(3);
      setTimeLeft(30);
    } else if (selectedMode === 'advanced') {
      setHintsLeft(0);
      setTimeLeft(15);
    }
    
    setDogState('idle');
    setHintMessage(null);
  };

  const submitAnswer = (input: string) => {
    if (dogState !== 'idle') return; // 이미 판정 중이면 무시
    
    const currentQuiz = quizzes[currentIndex];
    const isCorrect = GameUseCase.checkAnswer(input, currentQuiz.answer);

    if (isCorrect) {
      setScore(prev => prev + 1);
      setCombo(prev => {
        const newCombo = prev + 1;
        // 콤보 보너스 체크 (5, 10, 15, 20 ...)
        let earnedCoins = 1;
        if (newCombo > 0 && newCombo % 5 === 0) {
          earnedCoins += 3;
        }
        
        // 코인 지급
        userRepo.addQuizCoins(earnedCoins).then(() => {
          setUserData(prevData => ({ ...prevData, quizCoins: prevData.quizCoins + earnedCoins }));
        });
        return newCombo;
      });
      setDogState('correct');
    } else {
      setCombo(0);
      setDogState('wrong');
    }
    setHintMessage(null);
    moveToNext();
  };

  const useHint = () => {
    if (hintsLeft > 0 && !hintMessage) {
      setHintsLeft(prev => prev - 1);
      const chosung = GameUseCase.getChosung(quizzes[currentIndex].answer);
      setHintMessage(`초성은 [${chosung}] 야!`);
      setDogState('hint');
      setTimeout(() => {
        setDogState(prev => prev === 'hint' ? 'idle' : prev);
      }, 2000);
    }
  };

  const usePassItem = async () => {
    if (dogState !== 'idle' || userData.quizPassTickets <= 0) return;
    const success = await userRepo.useQuizPassTicket();
    if (success) {
      setUserData(prev => ({ ...prev, quizPassTickets: prev.quizPassTickets - 1 }));
      setScore(prev => prev + 1);
      setCombo(prev => prev + 1);
      setDogState('pass'); // pass 처리용 상태
      setHintMessage('패스권 사용! (정답 인정)');
      
      // 코인도 지급할지 여부 결정 (현재는 패스권으로도 1코인 주거나 안 주거나. 안 주는 것으로 처리)
      
      moveToNext();
    }
  };

  const useExtraHintItem = async () => {
    if (userData.quizHintTickets <= 0) return;
    const success = await userRepo.useQuizHintTicket();
    if (success) {
      setUserData(prev => ({ ...prev, quizHintTickets: prev.quizHintTickets - 1 }));
      setHintsLeft(prev => prev + 1);
    }
  };

  const resetGame = () => {
    setMode(null);
    setQuizzes([]);
    setIsGameOver(false);
  };

  const buyPassTicket = async () => {
    if (await userRepo.spendQuizCoins(30)) {
      await userRepo.addQuizPassTicket();
      setUserData(await userRepo.getUserData());
    } else {
      alert("코인이 부족합니다!");
    }
  };

  const buyHintTicket = async () => {
    if (await userRepo.spendQuizCoins(10)) {
      await userRepo.addQuizHintTicket();
      setUserData(await userRepo.getUserData());
    } else {
      alert("코인이 부족합니다!");
    }
  };

  return {
    mode,
    quizzes,
    currentIndex,
    score,
    hintsLeft,
    combo,
    isGameOver,
    highScore,
    timeLeft,
    dogState,
    hintMessage,
    userData,
    startGame,
    submitAnswer,
    useHint,
    usePassItem,
    useExtraHintItem,
    buyPassTicket,
    buyHintTicket,
    resetGame
  };
}
