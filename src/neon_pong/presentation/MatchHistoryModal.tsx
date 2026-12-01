import React, { useState } from 'react';
import type { LocalCacheStats, MatchLog, UserProfile } from '../domain/types';
import { StorageService } from '../data/storage';
import { soundEngine } from '../audio/NeonSoundSynth';

interface MatchHistoryModalProps {
  userProfile: UserProfile;
  onClose: () => void;
}

const MODE_LABELS: Record<MatchLog['mode'], string> = {
  AI_EASY: 'AI [쉬움]',
  AI_NORMAL: 'AI [보통]',
  AI_HARD: 'AI [어려움]',
  LOCAL_PVP: '2인 로컬'
};

export const MatchHistoryModal: React.FC<MatchHistoryModalProps> = ({
  userProfile,
  onClose
}) => {
  const [history, setHistory] = useState<MatchLog[]>(() => StorageService.getMatchHistory());
  const [cacheStats, setCacheStats] = useState<LocalCacheStats>(() => StorageService.getCacheStats());

  const bestRally = history.reduce((max, entry) => Math.max(max, entry.maxRally), 0);
  const totalMatches = userProfile.totalWins + userProfile.totalLosses;
  const winRate = totalMatches > 0 ? Math.round((userProfile.totalWins / totalMatches) * 100) : 0;

  const handleClearHistory = () => {
    soundEngine.playButtonClick();
    if (window.confirm('최근 매치 전적 로그만 삭제하시겠습니까? (보유 코인과 스킨은 유지됩니다)')) {
      StorageService.clearMatchHistory();
      setHistory([]);
      setCacheStats(StorageService.getCacheStats());
    }
  };

  const formatDate = (iso: string) => {
    try {
      const date = new Date(iso);
      return date.toLocaleString('ko-KR', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-[#07071a] border-2 border-cyan-500/50 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-[0_0_50px_rgba(0,243,255,0.3)] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-cyan-900/40 flex justify-between items-center bg-black/40">
          <div>
            <h2 className="text-2xl font-black italic tracking-wider text-cyan-400 font-mono drop-shadow-[0_0_10px_#00f3ff]">
              로컬 전적 & 캐시 대시보드
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              외부 DB 없이 브라우저 로컬 캐시(LocalStorage + IndexedDB)에 저장된 기록입니다.
            </p>
          </div>
          <button
            onClick={() => {
              soundEngine.playButtonClick();
              onClose();
            }}
            className="text-gray-400 hover:text-white text-xl font-bold w-9 h-9 rounded-full bg-gray-900 hover:bg-gray-800 flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-6 pb-3">
          <div className="bg-black/50 border border-cyan-500/30 rounded-2xl p-3 text-center">
            <div className="text-[11px] font-mono text-gray-400">1P AI 전적</div>
            <div className="text-lg font-black font-mono text-white mt-1">
              {userProfile.totalWins}승 {userProfile.totalLosses}패
            </div>
          </div>
          <div className="bg-black/50 border border-pink-500/30 rounded-2xl p-3 text-center">
            <div className="text-[11px] font-mono text-gray-400">승률</div>
            <div className="text-lg font-black font-mono text-pink-400 mt-1">{winRate}%</div>
          </div>
          <div className="bg-black/50 border border-yellow-500/30 rounded-2xl p-3 text-center">
            <div className="text-[11px] font-mono text-gray-400">역대 최고 랠리</div>
            <div className="text-lg font-black font-mono text-yellow-300 mt-1">{bestRally}회</div>
          </div>
          <div className="bg-black/50 border border-emerald-500/30 rounded-2xl p-3 text-center">
            <div className="text-[11px] font-mono text-gray-400">로컬 캐시 용량</div>
            <div className="text-lg font-black font-mono text-emerald-400 mt-1">
              {(cacheStats.estimatedBytes / 1024).toFixed(1)} KB
            </div>
          </div>
        </div>

        {/* Cache Engine Status Pill */}
        <div className="px-6 pb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex items-center gap-2 text-emerald-300 bg-emerald-950/50 border border-emerald-500/40 px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              Zero-DB 로컬 캐시 활성 · LocalStorage{' '}
              {cacheStats.indexedDbMirrorActive ? '+ IndexedDB 미러 동기화' : '저장 모드'}
            </span>
          </div>
          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-red-400 hover:text-red-300 hover:underline cursor-pointer"
            >
              전적 로그 비우기
            </button>
          )}
        </div>

        {/* Match List */}
        <div className="px-6 pb-6 overflow-y-auto flex-1 space-y-2.5">
          {history.length === 0 ? (
            <div className="h-44 rounded-2xl border border-dashed border-gray-800 bg-black/30 flex flex-col items-center justify-center text-gray-500 font-mono text-xs gap-2">
              <span className="text-2xl">🏓</span>
              <span>아직 저장된 경기 기록이 없습니다.</span>
              <span>첫 경기를 완료하면 자동으로 로컬 캐시에 기록됩니다.</span>
            </div>
          ) : (
            history.map((log) => {
              const isP1Win = log.winner === 'P1';
              return (
                <div
                  key={log.id}
                  className="bg-black/50 border border-gray-800 hover:border-cyan-500/40 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-mono font-bold border ${
                        log.mode === 'LOCAL_PVP'
                          ? 'bg-purple-950/60 text-purple-300 border-purple-500/40'
                          : isP1Win
                          ? 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40'
                          : 'bg-pink-950/60 text-pink-300 border-pink-500/40'
                      }`}
                    >
                      {log.mode === 'LOCAL_PVP'
                        ? isP1Win
                          ? '1P 승'
                          : '2P 승'
                        : isP1Win
                        ? '승리'
                        : '패배'}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-mono font-bold text-white flex items-center gap-2">
                        <span>
                          {log.p1Score} : {log.p2Score}
                        </span>
                        <span className="text-xs text-gray-400 font-normal">
                          · {MODE_LABELS[log.mode]}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-gray-500">
                        {formatDate(log.playedAt)} · 최고 랠리 {log.maxRally}회 · {log.durationSeconds}초
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs shrink-0">
                    {log.coinsRewarded > 0 ? (
                      <span className="text-yellow-300 font-bold">+{log.coinsRewarded} 🪙</span>
                    ) : (
                      <span className="text-gray-500">친선전</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
