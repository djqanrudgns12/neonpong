import React from 'react';
import type { MatchStats, GameState } from '../domain/types';

interface GameHUDProps {
  stats: MatchStats;
  gameState: GameState;
  ballSpeed?: number;
  p1SpecialCharges?: number;
  p2SpecialCharges?: number;
  p1SpecialArmed?: boolean;
  p2SpecialArmed?: boolean;
  onTriggerP1Special?: () => void;
  onTriggerP2Special?: () => void;
  onPauseToggle: () => void;
  onExitToLobby: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  stats,
  gameState,
  ballSpeed = 820,
  p1SpecialCharges = 0,
  p2SpecialCharges = 0,
  p1SpecialArmed = false,
  p2SpecialArmed = false,
  onTriggerP1Special,
  onTriggerP2Special,
  onPauseToggle,
  onExitToLobby
}) => {
  const isP2AI = stats.gameMode !== 'LOCAL_PVP';
  const isHyperHype = stats.rallyCount >= 10;
  const isSupercharged = stats.rallyCount >= 5;

  const getModeLabel = () => {
    switch (stats.gameMode) {
      case 'AI_EASY': return 'AI [쉬움]';
      case 'AI_NORMAL': return 'AI [보통]';
      case 'AI_HARD': return 'AI [어려움]';
      case 'LOCAL_PVP': return '2인 로컬 대전';
    }
  };

  // Speed bar percentage (820 to 2500)
  const speedPercent = Math.min(100, Math.max(10, ((ballSpeed - 820) / (2500 - 820)) * 100));

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between px-4 pt-12 pb-5 md:p-6 select-none">
      {/* Top Header & Scoreboard */}
      <div className="flex items-start justify-between w-full">
        {/* Left Player Info */}
        <div className="flex items-center gap-4 bg-black/70 backdrop-blur-md px-6 py-3 rounded-2xl border border-cyan-500/50 shadow-[0_0_20px_rgba(0,243,255,0.3)]">
          <div className="w-3.5 h-3.5 rounded-full bg-cyan-400 animate-ping" />
          <div>
            <div className="text-xs font-mono tracking-widest text-cyan-400 font-bold">플레이어 1</div>
            <div className="text-xs text-gray-400 font-mono">조작키: [W] / [S]</div>
            {/* P1 Special Attack Indicator */}
            {p1SpecialArmed ? (
              <div className="mt-1 px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-400 text-[10px] font-bold text-cyan-300 animate-pulse shadow-[0_0_12px_#00f3ff]">
                ⚡ 초광속 스매시 장전 중!
              </div>
            ) : p1SpecialCharges > 0 ? (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTriggerP1Special?.();
                }}
                className="mt-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black text-[10px] font-black cursor-pointer shadow-[0_0_15px_rgba(255,234,0,0.8)] animate-bounce pointer-events-auto"
              >
                🔥 2점차 특수공격 1회 가능! [SPACE]
              </button>
            ) : null}
          </div>
        </div>

        {/* Center Mega Scoreboard & Rally Gauge */}
        <div className="flex flex-col items-center">
          <div className="text-[11px] font-mono tracking-widest text-cyan-300 font-semibold mb-1 bg-cyan-950/70 px-4 py-0.5 rounded-full border border-cyan-500/40">
            목표: {stats.winningScore}점 선승 • {getModeLabel()}
          </div>

          {/* Glowing Scoreboard Container */}
          <div className={`flex items-center gap-6 bg-black/85 px-10 py-2 rounded-2xl border transition-all duration-300 ${
            isHyperHype
              ? 'border-yellow-400 shadow-[0_0_35px_rgba(255,234,0,0.6)] animate-pulse'
              : isSupercharged
              ? 'border-pink-500 shadow-[0_0_30px_rgba(255,0,127,0.5)]'
              : 'border-cyan-500/50 shadow-[0_0_25px_rgba(0,243,255,0.4)]'
          }`}>
            <span className="text-5xl font-black font-mono text-cyan-400 drop-shadow-[0_0_15px_#00f3ff]">
              {stats.p1Score}
            </span>
            <span className="text-2xl font-bold text-gray-500">:</span>
            <span className="text-5xl font-black font-mono text-pink-500 drop-shadow-[0_0_15px_#ff007f]">
              {stats.p2Score}
            </span>
          </div>

          {/* Real-time Rally & Speed Meter */}
          <div className="mt-2 flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-3">
              <div className={`text-xs font-mono font-bold tracking-widest px-4 py-1 rounded-full border transition-all ${
                isHyperHype
                  ? 'bg-red-950/80 text-yellow-300 border-red-500 shadow-[0_0_15px_#ff0055] animate-bounce'
                  : isSupercharged
                  ? 'bg-yellow-950/70 text-yellow-300 border-yellow-500 shadow-[0_0_12px_#ffff00]'
                  : 'bg-black/60 text-cyan-300 border-cyan-500/40'
              }`}>
                ⚡ 랠리: <span className="text-white font-extrabold text-sm">{stats.rallyCount}</span>회
                {stats.maxRallyCount > 0 && (
                  <span className="text-gray-400 ml-2 font-normal">(최고 {stats.maxRallyCount}회)</span>
                )}
              </div>

              {/* Speed Meter Tag */}
              <div className="text-[11px] font-mono font-bold bg-black/60 text-gray-300 border border-gray-700 px-3 py-1 rounded-full">
                🚀 <span className="text-cyan-400">{Math.round(ballSpeed)}</span> PX/S
              </div>
            </div>

            {/* Dynamic Energy Bar */}
            <div className="w-48 h-1.5 bg-gray-900 rounded-full overflow-hidden border border-gray-800">
              <div
                className={`h-full transition-all duration-150 ${
                  isHyperHype
                    ? 'bg-gradient-to-r from-yellow-400 via-pink-500 to-red-500 shadow-[0_0_8px_#ff0055]'
                    : isSupercharged
                    ? 'bg-gradient-to-r from-cyan-400 to-pink-500 shadow-[0_0_8px_#00f3ff]'
                    : 'bg-cyan-400'
                }`}
                style={{ width: `${speedPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Player / AI Info */}
        <div className="flex items-center gap-4 bg-black/70 backdrop-blur-md px-6 py-3 rounded-2xl border border-pink-500/50 shadow-[0_0_20px_rgba(255,0,127,0.3)]">
          <div className="text-right">
            <div className="text-xs font-mono tracking-widest text-pink-400 font-bold">
              {isP2AI ? '사이버 AI' : '플레이어 2'}
            </div>
            <div className="text-xs text-gray-400 font-mono">
              {isP2AI ? getModeLabel() : '조작키: [▲] / [▼]'}
            </div>
            {/* P2 Special Attack Indicator */}
            {p2SpecialArmed ? (
              <div className="mt-1 px-2.5 py-0.5 rounded-full bg-pink-950 border border-pink-400 text-[10px] font-bold text-pink-300 animate-pulse shadow-[0_0_12px_#ff007f]">
                ⚠️ 상대 특수 스매시 장전!
              </div>
            ) : p2SpecialCharges > 0 && !isP2AI ? (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTriggerP2Special?.();
                }}
                className="mt-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400 text-white text-[10px] font-black cursor-pointer shadow-[0_0_15px_rgba(255,0,127,0.8)] animate-bounce pointer-events-auto"
              >
                🔥 2점차 특수공격 1회 가능! [ENTER]
              </button>
            ) : null}
          </div>
          <div className="w-3.5 h-3.5 rounded-full bg-pink-500 animate-ping" />
        </div>
      </div>

      {/* Countdown Overlay */}
      {gameState === 'COUNTDOWN' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl md:text-8xl font-black italic tracking-widest text-white animate-pulse drop-shadow-[0_0_40px_#00f3ff] font-mono">
            서브 준비!
          </div>
        </div>
      )}

      {/* Point Scored Notification */}
      {gameState === 'POINT_SCORED' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-7xl font-black italic tracking-wider text-yellow-300 animate-bounce drop-shadow-[0_0_45px_#ffff00] font-mono">
            득점!!
          </div>
        </div>
      )}

      {/* Bottom Floating Control Buttons */}
      <div className="flex items-center justify-between w-full pointer-events-auto">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.currentTarget.blur();
            onExitToLobby();
          }}
          className="bg-black/75 hover:bg-red-950/80 text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-500/50 px-5 py-2.5 rounded-xl font-mono text-xs tracking-wider transition-all duration-200 shadow-lg cursor-pointer"
        >
          ⏏ 기권하고 로비로
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.currentTarget.blur();
            onPauseToggle();
          }}
          className="bg-black/75 hover:bg-cyan-950/80 text-cyan-400 border border-cyan-500/40 hover:border-cyan-400 px-6 py-2.5 rounded-xl font-mono text-xs tracking-wider transition-all duration-200 shadow-[0_0_15px_rgba(0,243,255,0.25)] cursor-pointer"
        >
          {gameState === 'PAUSED' ? '▶ 계속하기 [SPACE]' : '⏸ 일시정지 [ESC]'}
        </button>
      </div>
    </div>
  );
};
