import React, { useEffect } from 'react';
import type { AIDifficulty, AppSettings, GameMode, UserProfile } from '../domain/types';
import { soundEngine } from '../audio/NeonSoundSynth';
import { StorageService } from '../data/storage';
import { APP_INFO } from '../../config/appInfo';

interface LobbyScreenProps {
  userProfile: UserProfile;
  settings: AppSettings;
  onSettingsUpdate: (updated: AppSettings) => void;
  onStartGame: (mode: GameMode) => void;
  onOpenShop: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  userProfile,
  settings,
  onSettingsUpdate,
  onStartGame,
  onOpenShop,
  onOpenHistory,
  onOpenSettings
}) => {
  const selectedDifficulty = settings?.aiDifficulty ?? 'NORMAL';
  const isBgmActive = Boolean(settings?.bgmEnabled && settings?.bgmVolume > 0);

  // Start Lobby BGM on first user gesture if enabled (satisfies browser autoplay policy)
  useEffect(() => {
    const handleFirstUserGesture = () => {
      if (soundEngine.bgmEnabled && soundEngine.bgmVolume > 0 && !soundEngine.isLobbyBgmPlaying) {
        soundEngine.unlockAudio();
        soundEngine.startLobbyBGM();
      }
    };

    window.addEventListener('pointerdown', handleFirstUserGesture, { once: true });
    window.addEventListener('keydown', handleFirstUserGesture, { once: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstUserGesture);
      window.removeEventListener('keydown', handleFirstUserGesture);
    };
  }, []);

  const toggleLobbyBgm = () => {
    soundEngine.playButtonClick();
    if (isBgmActive) {
      soundEngine.setBgmEnabled(false);
      soundEngine.stopAllBGM();
      const next = { ...settings, bgmEnabled: false };
      StorageService.saveSettings(next);
      onSettingsUpdate(next);
    } else {
      const nextVol = settings.bgmVolume > 0 ? settings.bgmVolume : 0.45;
      soundEngine.setBgmVolume(nextVol);
      soundEngine.setBgmEnabled(true);
      soundEngine.startLobbyBGM();
      const next = { ...settings, bgmEnabled: true, bgmVolume: nextVol };
      StorageService.saveSettings(next);
      onSettingsUpdate(next);
    }
  };

  const handleDifficultyChange = (diff: AIDifficulty) => {
    soundEngine.playButtonClick();
    const next = { ...settings, aiDifficulty: diff };
    StorageService.saveSettings(next);
    onSettingsUpdate(next);
  };

  const handleStartAI = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    soundEngine.playButtonClick();
    soundEngine.stopLobbyBGM();
    const mode: GameMode =
      selectedDifficulty === 'EASY'
        ? 'AI_EASY'
        : selectedDifficulty === 'NORMAL'
        ? 'AI_NORMAL'
        : 'AI_HARD';
    onStartGame(mode);
  };

  const handleStartPvP = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    soundEngine.playButtonClick();
    soundEngine.stopLobbyBGM();
    onStartGame('LOCAL_PVP');
  };

  const totalMatches = userProfile.totalWins + userProfile.totalLosses;
  const winRate = totalMatches > 0 ? Math.round((userProfile.totalWins / totalMatches) * 100) : 0;

  return (
    <div className="relative w-full h-full min-h-screen bg-[#050512] text-white flex flex-col justify-between p-6 md:p-10 select-none overflow-hidden font-sans">
      {/* Background Animated Neon Grid & Glow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00f3ff0d_1px,transparent_1px),linear-gradient(to_bottom,#00f3ff0d_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar: Profile & Balance & Tools */}
      <div className="relative z-10 flex flex-wrap justify-between items-center gap-3 max-w-5xl mx-auto w-full pt-8 md:pt-0">
        {/* User Stats Card */}
        <div className="flex items-center gap-4 bg-black/50 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-cyan-500/30 shadow-[0_0_15px_rgba(0,243,255,0.15)]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-400 flex items-center justify-center font-black font-mono text-black text-lg">
            ⚡
          </div>
          <div>
            <div className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-2">
              <span>{userProfile.username}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                로컬 캐시
              </span>
            </div>
            <div className="text-[11px] text-gray-400 font-mono">
              전적: <span className="text-white font-bold">{userProfile.totalWins}승 {userProfile.totalLosses}패</span> (승률 {winRate}%)
            </div>
          </div>
        </div>

        {/* Currency & Audio & Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Lobby BGM Toggle Button */}
          <button
            onClick={toggleLobbyBgm}
            className={`px-3.5 py-2 rounded-2xl font-mono text-xs font-bold transition flex items-center gap-2 cursor-pointer border ${
              isBgmActive
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(0,243,255,0.3)] animate-pulse'
                : 'bg-black/60 text-gray-400 border-gray-700 hover:text-white'
            }`}
            title="로비 배경음악 켜기/끄기"
          >
            <span>{isBgmActive ? '🔊' : '🔇'}</span>
            <span>{isBgmActive ? 'BGM 켜짐' : 'BGM 꺼짐'}</span>
          </button>

          <div className="bg-yellow-950/60 border border-yellow-500/40 px-4 py-2 rounded-2xl font-mono text-sm font-bold text-yellow-300 shadow-[0_0_15px_rgba(255,234,0,0.2)]">
            🪙 {userProfile.coins} 코인
          </div>

          <button
            onClick={() => {
              soundEngine.playButtonClick();
              onOpenHistory();
            }}
            className="bg-black/60 hover:bg-emerald-950 text-emerald-300 border border-emerald-500/40 hover:border-emerald-400 px-3.5 py-2 rounded-2xl font-mono text-xs font-bold transition cursor-pointer"
          >
            📜 전적 기록
          </button>

          <button
            onClick={() => {
              soundEngine.playButtonClick();
              onOpenShop();
            }}
            className="bg-black/60 hover:bg-cyan-950 text-cyan-400 border border-cyan-500/40 hover:border-cyan-400 px-4 py-2 rounded-2xl font-mono text-xs font-bold transition shadow-[0_0_10px_rgba(0,243,255,0.2)] cursor-pointer"
          >
            🛒 상점 / 락커룸
          </button>

          <button
            onClick={() => {
              soundEngine.playButtonClick();
              onOpenSettings();
            }}
            className="bg-black/60 hover:bg-gray-800 text-gray-300 border border-gray-700 hover:border-gray-500 px-3.5 py-2 rounded-2xl font-mono text-xs font-bold transition cursor-pointer"
          >
            ⚙ 설정
          </button>
        </div>
      </div>

      {/* Center: Mega Neon Title & Mode Selection */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto max-w-4xl mx-auto w-full">
        {/* Title */}
        <div className="mb-2 inline-block px-4 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 text-xs font-mono tracking-widest font-bold">
          2D 네온 아케이드 사이버 탁구 • v{APP_INFO.version}
        </div>
        <h1 className="text-5xl md:text-8xl font-black italic tracking-wider mb-2 font-mono bg-gradient-to-r from-cyan-400 via-white to-pink-500 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(0,243,255,0.6)]">
          {APP_INFO.displayName}
        </h1>
        <p className="text-gray-400 text-sm md:text-base font-mono mb-8 md:mb-10 tracking-widest">
          초고속 핑퐁 랠리 • 실시간 연속 충돌 물리 엔진
        </p>

        {/* Game Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
          {/* Card 1: 1P vs AI */}
          <div className="bg-gradient-to-b from-[#0a0a24]/90 to-[#040412]/90 border-2 border-cyan-500/40 hover:border-cyan-400 rounded-3xl p-6 transition-all duration-300 shadow-[0_0_25px_rgba(0,243,255,0.2)] hover:shadow-[0_0_40px_rgba(0,243,255,0.4)] flex flex-col justify-between">
            <div>
              <div className="text-cyan-400 font-mono font-bold text-xs tracking-widest mb-1">
                싱글 모드
              </div>
              <h3 className="text-2xl font-black font-mono text-white mb-2">1인용 VS 인공지능(AI)</h3>
              <p className="text-xs text-gray-400 mb-6">
                지능형 궤적 예측 알고리즘이 탑재된 사이버 AI와 1:1 대결을 펼치세요.
              </p>

              {/* Difficulty selector */}
              <div className="flex gap-2 mb-6">
                {(['EASY', 'NORMAL', 'HARD'] as const).map(diff => (
                  <button
                    key={diff}
                    onClick={() => handleDifficultyChange(diff)}
                    className={`flex-1 py-1.5 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
                      selectedDifficulty === diff
                        ? diff === 'EASY'
                          ? 'bg-green-500 text-black shadow-[0_0_10px_#00ff66]'
                          : diff === 'NORMAL'
                          ? 'bg-cyan-400 text-black shadow-[0_0_10px_#00f3ff]'
                          : 'bg-red-500 text-white shadow-[0_0_10px_#ff0055]'
                        : 'bg-black/50 text-gray-400 hover:text-white border border-gray-800'
                    }`}
                  >
                    {diff === 'EASY' ? '쉬움' : diff === 'NORMAL' ? '보통' : '어려움'}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartAI}
              className="w-full bg-cyan-400 hover:bg-cyan-300 text-black font-mono font-black py-3.5 rounded-2xl shadow-[0_0_20px_rgba(0,243,255,0.5)] transition duration-200 cursor-pointer text-sm tracking-wider"
            >
              AI 대전 시작 ▶
            </button>
          </div>

          {/* Card 2: 2P Local Match */}
          <div className="bg-gradient-to-b from-[#1a0520]/90 to-[#08020c]/90 border-2 border-pink-500/40 hover:border-pink-400 rounded-3xl p-6 transition-all duration-300 shadow-[0_0_25px_rgba(255,0,127,0.2)] hover:shadow-[0_0_40px_rgba(255,0,127,0.4)] flex flex-col justify-between">
            <div>
              <div className="text-pink-400 font-mono font-bold text-xs tracking-widest mb-1">
                한 키보드로 2인용
              </div>
              <h3 className="text-2xl font-black font-mono text-white mb-2">2인 로컬 대전 (PVP)</h3>
              <p className="text-xs text-gray-400 mb-6">
                친구와 한 키보드에 나란히 앉아 실시간으로 즐기는 2인 대전 모드입니다.
              </p>

              {/* Key guide preview */}
              <div className="bg-black/50 border border-gray-800 rounded-xl p-3 mb-6 text-[11px] font-mono flex justify-around text-gray-400">
                <div>1P: <span className="text-cyan-400 font-bold">[W] / [S]</span></div>
                <div>2P: <span className="text-pink-400 font-bold">[▲] / [▼]</span></div>
              </div>
            </div>

            <button
              onClick={handleStartPvP}
              className="w-full bg-pink-500 hover:bg-pink-400 text-white font-mono font-black py-3.5 rounded-2xl shadow-[0_0_20px_rgba(255,0,127,0.5)] transition duration-200 cursor-pointer text-sm tracking-wider"
            >
              2인 대전 시작 ⚔
            </button>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="relative z-10 text-center text-xs font-mono text-gray-500">
        {APP_INFO.displayName} v{APP_INFO.version} • 조작 안내: 1P [W]/[S] • 2P [▲]/[▼] • 일시정지 [SPACE] 또는 [ESC] • 5점 선승제 • 서버 DB 없이 브라우저 로컬 캐싱
      </div>
    </div>
  );
};
