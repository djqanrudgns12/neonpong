import React from 'react';

interface GameSelectScreenProps {
  onSelect: (game: 'quiz' | 'word') => void;
}

export const GameSelectScreen: React.FC<GameSelectScreenProps> = ({ onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold text-pink-500 drop-shadow-md mb-2">끝말잇기&동물 퀴즈</h1>
        <p className="text-xl text-gray-600">어떤 게임을 플레이할까요?</p>
      </div>

      <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6">
        <button 
          onClick={() => onSelect('quiz')} 
          className="flex flex-col items-center bg-yellow-100 hover:bg-yellow-200 border-4 border-yellow-300 p-8 rounded-3xl shadow-lg transition transform hover:scale-105"
        >
          <span className="text-6xl mb-4">🐶</span>
          <span className="text-2xl font-bold text-yellow-700">동물 상식 퀴즈</span>
          <span className="text-sm text-yellow-600 mt-2">상식을 풀고 코인을 모아보세요!</span>
        </button>
        
        <button 
          onClick={() => onSelect('word')} 
          className="flex flex-col items-center bg-blue-100 hover:bg-blue-200 border-4 border-blue-300 p-8 rounded-3xl shadow-lg transition transform hover:scale-105"
        >
          <span className="text-6xl mb-4">💬</span>
          <span className="text-2xl font-bold text-blue-700">인공지능 끝말잇기</span>
          <span className="text-sm text-blue-600 mt-2">AI와의 치열한 두뇌 싸움!</span>
        </button>
      </div>
    </div>
  );
};
