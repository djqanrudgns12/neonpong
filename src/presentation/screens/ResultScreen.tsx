import React from 'react';
import { GameUseCase } from '../../usecases/GameUseCase';

interface ResultScreenProps {
  score: number;
  total: number;
  onRestart: () => void;
  onHome: () => void;
  isWordChain?: boolean;
  wordChainResult?: 'win' | 'lose' | null;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ score, total, onRestart, onHome, isWordChain, wordChainResult }) => {
  let feedbackText: string;
  let emoji = '';
  let color = '';
  
  if (isWordChain) {
    if (wordChainResult === 'win') {
      feedbackText = '너무 잘해요!';
      emoji = '🎉';
      color = 'text-pink-600';
    } else {
      feedbackText = '더 노력해봐요!';
      emoji = '🥺';
      color = 'text-gray-500';
    }
  } else {
    const feedback = GameUseCase.getFeedbackMessage(score, total);
    feedbackText = feedback.text;
    switch (feedback.type) {
      case 'beginner': emoji = '🥺'; color = 'text-gray-500'; break;
      case 'intermediate': emoji = '🙂'; color = 'text-blue-500'; break;
      case 'advanced': emoji = '😆'; color = 'text-orange-500'; break;
      case 'master': emoji = '👑🎉'; color = 'text-pink-600'; break;
    }
  }

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">🎉 게임 종료!</h1>
        {!isWordChain && (
          <p className="text-2xl text-gray-600">맞춘 문제: <span className="font-bold text-pink-500">{score}</span> / {total}</p>
        )}
      </div>

      <div className="flex flex-col items-center space-y-4 my-8">
        <div className="text-8xl animate-bounce">
          {emoji}
        </div>
        <div className={`text-3xl font-bold ${color} bg-white px-8 py-4 rounded-2xl shadow-sm border-2 border-gray-100`}>
          {feedbackText}
        </div>
      </div>

      <div className="flex space-x-4">
        <button 
          onClick={onRestart}
          className="bg-blue-400 hover:bg-blue-500 text-white text-xl py-3 px-6 rounded-xl shadow-md transition-transform transform hover:scale-105"
        >
          다시 하기 🔄
        </button>
        <button 
          onClick={onHome}
          className="bg-gray-400 hover:bg-gray-500 text-white text-xl py-3 px-6 rounded-xl shadow-md transition-transform transform hover:scale-105"
        >
          메인으로 🏠
        </button>
      </div>
    </div>
  );
};
