import React from 'react';
import type { GameMode } from '../hooks/useGameSession';
import type { UserData } from '../../domain/repositories/UserRepository';

interface MainScreenProps {
  highScore: number;
  userData: UserData;
  onStart: (mode: GameMode) => void;
  onBuyPass: () => void;
  onBuyHint: () => void;
}

export const MainScreen: React.FC<MainScreenProps> = ({ highScore, userData, onStart, onBuyPass, onBuyHint }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-pink-500 mb-4 drop-shadow-md">🐾 멍멍 동물 퀴즈 🐾</h1>
        <p className="text-xl text-gray-600">귀여운 멍멍이와 함께 동물 박사가 되어봐요!</p>
      </div>

      <div className="flex space-x-4">
        <div className="bg-white px-8 py-4 rounded-2xl shadow-sm border-2 border-yellow-200">
          <p className="text-2xl text-yellow-600 font-bold">🏆 최고 기록: {highScore} / 20</p>
        </div>
        <div className="bg-yellow-100 px-8 py-4 rounded-2xl shadow-sm border-2 border-yellow-300">
          <p className="text-2xl text-yellow-700 font-bold">💰 상식 퀴즈 코인: {userData.quizCoins}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border-2 border-pink-200 flex flex-col items-center">
        <h2 className="text-xl font-bold text-pink-500 mb-2">🛒 아이템 상점</h2>
        <div className="flex space-x-4">
          <button 
            onClick={onBuyPass}
            className="flex flex-col items-center bg-gray-50 hover:bg-gray-100 p-2 rounded-xl border border-gray-200"
          >
            <span className="text-2xl">⏭️</span>
            <span className="text-sm font-bold">패스권 ({userData.quizPassTickets}개)</span>
            <span className="text-xs text-red-500">30코인</span>
          </button>
          <button 
            onClick={onBuyHint}
            className="flex flex-col items-center bg-gray-50 hover:bg-gray-100 p-2 rounded-xl border border-gray-200"
          >
            <span className="text-2xl">💡</span>
            <span className="text-sm font-bold">힌트권 ({userData.quizHintTickets}개)</span>
            <span className="text-xs text-red-500">10코인</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col space-y-4 w-64">
        <button 
          onClick={() => onStart('beginner')}
          className="bg-green-400 hover:bg-green-500 text-white text-2xl py-3 px-6 rounded-xl shadow-md transition-transform transform hover:scale-105 active:scale-95"
        >
          초급 (타이머 없음) 🌱
        </button>
        <button 
          onClick={() => onStart('intermediate')}
          className="bg-yellow-400 hover:bg-yellow-500 text-white text-2xl py-3 px-6 rounded-xl shadow-md transition-transform transform hover:scale-105 active:scale-95"
        >
          중급 (30초) ⭐
        </button>
        <button 
          onClick={() => onStart('advanced')}
          className="bg-red-400 hover:bg-red-500 text-white text-2xl py-3 px-6 rounded-xl shadow-md transition-transform transform hover:scale-105 active:scale-95"
        >
          고급 (15초) 🔥
        </button>
      </div>
    </div>
  );
};
