import React, { useState, useEffect, useRef } from 'react';
import type { Quiz } from '../../domain/entities/Quiz';
import type { GameMode } from '../hooks/useGameSession';
import { ProgressBar } from '../components/ProgressBar';
import { DogCharacter } from '../components/DogCharacter';

interface GameScreenProps {
  quiz: Quiz;
  currentIndex: number;
  totalQuizzes: number;
  mode: GameMode;
  timeLeft: number;
  combo: number;
  hintsLeft: number;
  dogState: 'idle' | 'correct' | 'wrong' | 'hint' | 'pass';
  hintMessage: string | null;
  userData: import('../../domain/repositories/UserRepository').UserData;
  onSubmit: (answer: string) => void;
  onUseHint: () => void;
  onUsePass: () => void;
  onUseExtraHint: () => void;
  onHome: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  quiz, currentIndex, totalQuizzes, mode, timeLeft, combo, hintsLeft, dogState, hintMessage, userData, onSubmit, onUseHint, onUsePass, onUseExtraHint, onHome
}) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // 입력창 포커스 유지
  useEffect(() => {
    if (dogState === 'idle' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [quiz, dogState]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || dogState !== 'idle') return;
    onSubmit(input);
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto animate-fade-in relative pt-4">
      <ProgressBar current={currentIndex + 1} total={totalQuizzes} />
      
      {/* 힌트 및 타이머 영역 */}
      <div className="flex justify-between items-center mb-2 px-2">
        <button 
          onClick={onUseHint}
          disabled={hintsLeft === 0 || dogState !== 'idle' || !!hintMessage}
          className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-bold shadow-sm transition ${
            hintsLeft > 0 ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          <span>💡 힌트</span>
          <span className="bg-white px-2 rounded-full">{hintsLeft}</span>
        </button>

        {mode !== 'beginner' && (
          <div className={`text-xl font-bold px-3 py-1 rounded-full shadow-sm ${
            timeLeft <= 5 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-blue-100 text-blue-600'
          }`}>
            ⏱️ {timeLeft}초
          </div>
        )}

        <button 
          onClick={onHome}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded-full text-sm font-bold shadow-sm transition"
        >
          🏠 메인으로
        </button>
      </div>
      
      <div className="absolute top-16 right-4 flex flex-col space-y-2">
        <button 
          onClick={onUsePass}
          disabled={userData.quizPassTickets <= 0 || dogState !== 'idle'}
          className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-bold shadow-sm transition ${
            userData.quizPassTickets > 0 && dogState === 'idle' ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          title="패스권 (정답 인정 후 다음으로)"
        >
          <span>⏭️ 패스</span>
          <span className="bg-white px-2 rounded-full">{userData.quizPassTickets}</span>
        </button>
        <button 
          onClick={onUseExtraHint}
          disabled={userData.quizHintTickets <= 0}
          className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-bold shadow-sm transition ${
            userData.quizHintTickets > 0 ? 'bg-orange-100 text-orange-700 hover:bg-orange-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          title="힌트 추가권 (남은 힌트 +1)"
        >
          <span>➕ 힌트</span>
          <span className="bg-white px-2 rounded-full">{userData.quizHintTickets}</span>
        </button>
      </div>

      <DogCharacter state={dogState} message={hintMessage} combo={combo} />

      <div className="bg-white rounded-3xl shadow-md p-8 mt-2 border-4 border-pink-100 relative">
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-indigo-100 text-indigo-700 font-bold px-4 py-1 rounded-full text-sm shadow-sm whitespace-nowrap">
          {quiz.category || '일반상식'}
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center mt-4 mb-8 break-keep">
          Q. {quiz.question}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={dogState !== 'idle'}
            placeholder="정답을 입력하세요"
            className="w-full text-center text-2xl py-4 px-6 bg-pink-50 border-2 border-pink-200 rounded-xl focus:outline-none focus:border-pink-400 transition disabled:opacity-50"
            autoComplete="off"
            spellCheck="false"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || dogState !== 'idle'}
            className="w-full bg-pink-400 hover:bg-pink-500 disabled:bg-gray-300 text-white text-xl font-bold py-4 rounded-xl shadow-sm transition-all active:scale-95"
          >
            확인
          </button>
        </form>
      </div>
    </div>
  );
};
