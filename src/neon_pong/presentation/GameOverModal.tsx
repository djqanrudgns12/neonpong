import React from 'react';
import type { MatchStats } from '../domain/types';

interface GameOverModalProps {
  stats: MatchStats;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  onPlayAgain,
  onBackToLobby
}) => {
  const isP1Winner = stats.winner === 'P1';
  const isP2AI = stats.gameMode !== 'LOCAL_PVP';

  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-gradient-to-b from-[#0a0a24] to-[#040410] border-2 border-cyan-500/60 rounded-3xl p-8 max-w-md w-full shadow-[0_0_60px_rgba(0,243,255,0.4)] text-center relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-cyan-500/20 blur-3xl pointer-events-none" />

        <div className="text-xs font-mono tracking-widest text-cyan-400 font-bold mb-2">
          경기 종료
        </div>

        <h2 className={`text-5xl font-black italic tracking-wider mb-6 drop-shadow-lg ${
          isP1Winner
            ? 'text-cyan-400 drop-shadow-[0_0_20px_#00f3ff]'
            : 'text-pink-500 drop-shadow-[0_0_20px_#ff007f]'
        }`}>
          {isP1Winner ? '🎉 승리!' : (isP2AI ? '😢 패배' : '🎉 플레이어 2 승리!')}
        </h2>

        {/* Score Card */}
        <div className="bg-black/60 border border-cyan-500/30 rounded-2xl p-4 mb-6 flex justify-around items-center">
          <div className="text-center">
            <div className="text-xs text-cyan-400 font-mono">플레이어 1</div>
            <div className="text-4xl font-black font-mono text-white mt-1">{stats.p1Score}</div>
          </div>
          <div className="text-2xl text-gray-500 font-bold">:</div>
          <div className="text-center">
            <div className="text-xs text-pink-400 font-mono">{isP2AI ? '인공지능' : '플레이어 2'}</div>
            <div className="text-4xl font-black font-mono text-white mt-1">{stats.p2Score}</div>
          </div>
        </div>

        {/* Match Statistics */}
        <div className="space-y-2 mb-6 text-sm font-mono">
          <div className="flex justify-between py-1 border-b border-gray-800 text-gray-400">
            <span>최고 랠리 (연속 타격):</span>
            <span className="text-yellow-400 font-bold">{stats.maxRallyCount}회</span>
          </div>
          <div className="flex justify-between py-1 border-b border-gray-800 text-gray-400">
            <span>획득한 상금:</span>
            <span className="text-cyan-300 font-bold">+{stats.coinsEarned} 코인 🪙</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={onBackToLobby}
            className="flex-1 bg-gray-900 hover:bg-gray-800 text-gray-300 font-mono text-sm py-3.5 rounded-xl border border-gray-700 transition cursor-pointer"
          >
            로비로 이동
          </button>
          <button
            onClick={onPlayAgain}
            className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-black font-mono text-sm py-3.5 rounded-xl shadow-[0_0_20px_rgba(0,243,255,0.5)] transition cursor-pointer"
          >
            다시 하기 ↻
          </button>
        </div>
      </div>
    </div>
  );
};
