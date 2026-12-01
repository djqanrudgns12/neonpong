import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, WordGameMode } from '../hooks/useWordChainSession';
import type { UserData } from '../../domain/repositories/UserRepository';

interface WordGameScreenProps {
  mode: WordGameMode;
  messages: ChatMessage[];
  userLives: number;
  aiLives: number;
  turn: 'user' | 'ai';
  userData: UserData;
  onSubmit: (word: string) => void;
  onUsePass: () => void;
  onUseRevive: () => void;
  onGiveUp: () => void;
  onHome: () => void;
}

export const WordGameScreen: React.FC<WordGameScreenProps> = ({
  mode, messages, userLives, aiLives, turn, userData, onSubmit, onUsePass, onUseRevive, onGiveUp, onHome
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 난이도에 따른 최대 목숨 계산
  const maxUserLives = mode === 'beginner' ? 3 : (mode === 'intermediate' ? 2 : 1);
  const maxAiLives = mode === 'beginner' ? 2 : (mode === 'intermediate' ? 2 : 2);

  const renderHearts = (current: number, max: number) => {
    return Array.from({ length: max }).map((_, i) => (
      <span key={i} className="text-xl md:text-2xl transition-all duration-300">
        {i < current ? '❤️' : '💔'}
      </span>
    ));
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || turn !== 'user') return;
    onSubmit(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto animate-fade-in relative pt-4">
      
      {/* 헤더 (메인으로 버튼 및 생명력 표시) */}
      <div className="flex justify-between items-center mb-4 px-2">
        <button 
          onClick={onHome}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded-full text-sm font-bold shadow-sm transition"
        >
          🏠 메인으로
        </button>
        <div className="text-gray-500 text-sm font-bold">
          끝말잇기 ({mode === 'beginner' ? '초보' : mode === 'intermediate' ? '중수' : '고수'})
        </div>
      </div>

      {/* 아이템 버튼 영역 */}
      <div className="absolute top-16 right-4 flex flex-col space-y-2 z-10">
        <button 
          onClick={onUsePass}
          disabled={userData.wordPassTickets <= 0 || turn !== 'user'}
          className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-bold shadow-sm transition ${
            userData.wordPassTickets > 0 && turn === 'user' ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          title="턴 넘기기권"
        >
          <span>⏭️ 패스</span>
          <span className="bg-white px-2 rounded-full">{userData.wordPassTickets}</span>
        </button>
        <button 
          onClick={onUseRevive}
          disabled={userData.wordReviveTickets <= 0 || userLives >= maxUserLives}
          className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-bold shadow-sm transition ${
            userData.wordReviveTickets > 0 && userLives < maxUserLives ? 'bg-pink-100 text-pink-700 hover:bg-pink-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          title="목숨 부활권"
        >
          <span>💖 부활</span>
          <span className="bg-white px-2 rounded-full">{userData.wordReviveTickets}</span>
        </button>
      </div>

      {/* 생명력 상태 바 */}
      <div className="flex justify-between items-center bg-white p-3 rounded-2xl shadow-sm border-2 border-blue-100 mb-4 mx-2 relative z-0">
        <div className="flex flex-col items-center w-1/2 border-r-2 border-gray-100">
          <span className="text-sm font-bold text-gray-600 mb-1">나의 목숨</span>
          <div className="flex space-x-1">{renderHearts(userLives, maxUserLives)}</div>
        </div>
        <div className="flex flex-col items-center w-1/2">
          <span className="text-sm font-bold text-gray-600 mb-1">AI 목숨</span>
          <div className="flex space-x-1">{renderHearts(aiLives, maxAiLives)}</div>
        </div>
      </div>

      {/* 채팅 내역 창 */}
      <div className="flex-1 bg-blue-50 rounded-3xl shadow-inner p-4 mb-4 overflow-y-auto border-2 border-blue-100 min-h-[50vh] flex flex-col space-y-3">
        {messages.map(msg => (
          <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : msg.sender === 'ai' ? 'items-start' : 'items-center'} w-full`}>
            {msg.sender === 'system' ? (
              <div className="bg-black/10 text-gray-600 px-3 py-1 rounded-full text-xs font-bold my-1">
                {msg.text}
              </div>
            ) : (
              <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-lg font-bold shadow-sm ${
                msg.sender === 'user' ? 'bg-blue-500 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-200'
              }`}>
                {msg.text}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* 입력 창 */}
      <form onSubmit={handleSubmit} className="flex space-x-2 px-2 pb-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={turn !== 'user'}
          placeholder={turn === 'user' ? "단어를 입력하세요" : "AI가 생각 중..."}
          className="flex-1 text-xl py-3 px-6 bg-white border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-400 transition disabled:opacity-50 disabled:bg-gray-100"
          autoComplete="off"
          spellCheck="false"
        />
        <button 
          type="button" 
          onClick={onGiveUp}
          disabled={turn !== 'user'}
          className="bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white text-xl font-bold px-4 rounded-xl shadow-sm transition-all active:scale-95 whitespace-nowrap"
        >
          포기
        </button>
        <button 
          type="submit" 
          disabled={!input.trim() || turn !== 'user'}
          className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white text-xl font-bold px-6 rounded-xl shadow-sm transition-all active:scale-95 whitespace-nowrap"
        >
          입력
        </button>
      </form>

    </div>
  );
};
