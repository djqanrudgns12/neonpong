import React from 'react';
import type { WordGameMode } from '../hooks/useWordChainSession';
import type { UserData } from '../../domain/repositories/UserRepository';

interface WordMainScreenProps {
  userData: UserData;
  onStart: (mode: WordGameMode) => void;
  onBuyPass: () => void;
  onBuyRevive: () => void;
}

export const WordMainScreen: React.FC<WordMainScreenProps> = ({ userData, onStart, onBuyPass, onBuyRevive }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8 animate-fade-in pt-12">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold text-blue-500 drop-shadow-md mb-2">💬 인공지능 끝말잇기</h1>
        <p className="text-xl text-gray-600">AI와 단어 대결을 펼쳐보세요!</p>
      </div>

      <div className="bg-blue-100 px-8 py-4 rounded-2xl shadow-sm border-2 border-blue-300">
        <p className="text-2xl text-blue-700 font-bold">💰 끝말잇기 코인: {userData.wordCoins}</p>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border-2 border-indigo-200 flex flex-col items-center">
        <h2 className="text-xl font-bold text-indigo-500 mb-2">🛒 끝말잇기 상점</h2>
        <div className="flex space-x-4">
          <button 
            onClick={onBuyPass}
            className="flex flex-col items-center bg-gray-50 hover:bg-gray-100 p-2 rounded-xl border border-gray-200 w-32"
          >
            <span className="text-2xl">⏭️</span>
            <span className="text-sm font-bold text-center">턴 넘기기권<br/>({userData.wordPassTickets}개)</span>
            <span className="text-xs text-red-500 mt-1">15코인</span>
          </button>
          <button 
            onClick={onBuyRevive}
            className="flex flex-col items-center bg-gray-50 hover:bg-gray-100 p-2 rounded-xl border border-gray-200 w-32"
          >
            <span className="text-2xl">💖</span>
            <span className="text-sm font-bold text-center">목숨 부활권<br/>({userData.wordReviveTickets}개)</span>
            <span className="text-xs text-red-500 mt-1">20코인</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col space-y-4 w-64">
        <button 
          onClick={() => onStart('beginner')} 
          className="bg-green-400 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-xl shadow-sm transition"
        >
          🌱 초보 (내 목숨 5개)
        </button>
        <button 
          onClick={() => onStart('intermediate')} 
          className="bg-blue-400 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-xl shadow-sm transition"
        >
          ⭐ 중수 (내 목숨 3개)
        </button>
        <button 
          onClick={() => onStart('advanced')} 
          className="bg-red-400 hover:bg-red-500 text-white font-bold py-3 px-6 rounded-xl shadow-sm transition"
        >
          🔥 고수 (내 목숨 2개)
        </button>
      </div>
    </div>
  );
};
