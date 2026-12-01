import React, { useRef, useState } from 'react';
import type { AppSettings, UserProfile } from '../domain/types';
import { StorageService } from '../data/storage';
import { soundEngine } from '../audio/NeonSoundSynth';
import { APP_INFO } from '../../config/appInfo';

interface SettingsModalProps {
  settings: AppSettings;
  userProfile: UserProfile;
  onSettingsUpdate: (settings: AppSettings) => void;
  onProfileUpdate: (profile: UserProfile) => void;
  onProfileReset: (newProfile: UserProfile) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  userProfile,
  onSettingsUpdate,
  onProfileUpdate,
  onProfileReset,
  onClose
}) => {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
  const [nickname, setNickname] = useState(userProfile.username);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cacheStats = StorageService.getCacheStats();

  // Toggle BGM On / Off
  const handleBgmToggle = () => {
    soundEngine.playButtonClick();
    const nextEnabled = !localSettings.bgmEnabled;
    const updated = { ...localSettings, bgmEnabled: nextEnabled };
    setLocalSettings(updated);

    soundEngine.setBgmEnabled(nextEnabled);
    if (!nextEnabled) {
      soundEngine.stopAllBGM();
    } else {
      soundEngine.startLobbyBGM();
    }

    StorageService.saveSettings(updated);
    onSettingsUpdate(updated);
  };

  // Change BGM Volume
  const handleBgmVolumeChange = (volume: number) => {
    const isMuted = volume <= 0;
    const updated = {
      ...localSettings,
      bgmVolume: volume,
      bgmEnabled: isMuted ? false : localSettings.bgmEnabled
    };
    setLocalSettings(updated);

    soundEngine.setBgmVolume(volume);
    if (isMuted) {
      soundEngine.setBgmEnabled(false);
      soundEngine.stopAllBGM();
    } else if (localSettings.bgmEnabled && !soundEngine.isLobbyBgmPlaying) {
      soundEngine.setBgmEnabled(true);
      soundEngine.startLobbyBGM();
    }

    StorageService.saveSettings(updated);
    onSettingsUpdate(updated);
  };

  // Toggle SFX On / Off
  const handleSfxToggle = () => {
    soundEngine.playButtonClick();
    const nextEnabled = !localSettings.sfxEnabled;
    const updated = { ...localSettings, sfxEnabled: nextEnabled };
    setLocalSettings(updated);

    soundEngine.setSfxEnabled(nextEnabled);
    StorageService.saveSettings(updated);
    onSettingsUpdate(updated);
  };

  // Change SFX Volume
  const handleSfxVolumeChange = (volume: number) => {
    const updated = {
      ...localSettings,
      sfxVolume: volume,
      sfxEnabled: volume > 0
    };
    setLocalSettings(updated);

    soundEngine.setSfxVolume(volume);
    soundEngine.setSfxEnabled(volume > 0);
    soundEngine.playButtonClick();

    StorageService.saveSettings(updated);
    onSettingsUpdate(updated);
  };

  // Toggle CRT Shader
  const handleCrtToggle = () => {
    soundEngine.playButtonClick();
    const updated = { ...localSettings, crtEnabled: !localSettings.crtEnabled };
    setLocalSettings(updated);
    StorageService.saveSettings(updated);
    onSettingsUpdate(updated);
  };

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playButtonClick();
    const updated = StorageService.updateUsername(nickname);
    setNickname(updated.username);
    onProfileUpdate(updated);
    setBackupNotice(`닉네임이 [${updated.username}](으)로 로컬 캐시에 저장되었습니다.`);
  };

  const handleExportBackup = () => {
    soundEngine.playButtonClick();
    const backup = StorageService.exportBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `neon-pong-local-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupNotice('로컬 저장 데이터를 JSON 파일로 내보냈습니다.');
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const text = await file.text();
    const result = StorageService.importBackup(text);
    setBackupNotice(result.message);
    if (result.success) {
      setLocalSettings(result.settings);
      setNickname(result.profile.username);
      onSettingsUpdate(result.settings);
      onProfileUpdate(result.profile);
    }
  };

  const handleResetData = () => {
    if (window.confirm('정말 모든 전적과 인벤토리를 초기화하시겠습니까? (되돌릴 수 없습니다)')) {
      const resetProfile = StorageService.resetAllData();
      const freshSettings = StorageService.getSettings();
      setLocalSettings(freshSettings);
      setNickname(resetProfile.username);
      onSettingsUpdate(freshSettings);
      onProfileReset(resetProfile);
      alert('모든 로컬 캐시 데이터가 초기화되었습니다.');
      onClose();
    }
  };

  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-[#07071a] border-2 border-cyan-500/50 rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col p-6 shadow-[0_0_50px_rgba(0,243,255,0.3)]">
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-gray-800 shrink-0">
          <div>
            <h2 className="text-xl font-mono font-black italic text-cyan-400 drop-shadow-[0_0_8px_#00f3ff]">
              환경 설정 & 로컬 캐시
            </h2>
            <p className="text-[11px] font-mono text-gray-500 mt-0.5">
              {APP_INFO.displayName} v{APP_INFO.version}
            </p>
          </div>
          <button
            onClick={() => {
              soundEngine.playButtonClick();
              onClose();
            }}
            className="text-gray-400 hover:text-white font-bold w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="py-5 space-y-5 overflow-y-auto pr-1 flex-1">
          {/* Player Nickname */}
          <div>
            <div className="text-xs font-mono font-bold text-gray-400 mb-2 tracking-wider">
              플레이어 프로필 (로컬 저장)
            </div>
            <form onSubmit={handleSaveNickname} className="flex gap-2 bg-black/40 p-3 rounded-2xl border border-gray-800">
              <input
                type="text"
                maxLength={16}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임 (최대 16자)"
                className="flex-1 bg-gray-950 border border-gray-700 focus:border-cyan-400 rounded-xl px-3 py-1.5 text-sm font-mono text-white outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold cursor-pointer transition"
              >
                저장
              </button>
            </form>
          </div>

          {/* Sound Controls */}
          <div>
            <div className="text-xs font-mono font-bold text-gray-400 mb-2 tracking-wider">
              사운드 설정 (배경음 및 효과음)
            </div>

            <div className="space-y-4 bg-black/40 p-4 rounded-2xl border border-gray-800">
              {/* BGM Row */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-gray-200">배경음악 (BGM)</span>
                    <span className="text-xs font-mono text-gray-400">
                      ({localSettings.bgmEnabled ? `${Math.round(localSettings.bgmVolume * 100)}%` : '음소거'})
                    </span>
                  </div>
                  <button
                    onClick={handleBgmToggle}
                    className={`px-3 py-1 rounded-xl font-mono text-xs font-bold transition cursor-pointer border ${
                      localSettings.bgmEnabled
                        ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_10px_rgba(0,243,255,0.4)]'
                        : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'
                    }`}
                  >
                    {localSettings.bgmEnabled ? '🔊 켜짐 (ON)' : '🔇 꺼짐 (OFF)'}
                  </button>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={localSettings.bgmEnabled ? localSettings.bgmVolume : 0}
                  onChange={(e) => handleBgmVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* SFX Row */}
              <div className="space-y-2 pt-2 border-t border-gray-800/80">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-gray-200">타격 효과음 (SFX)</span>
                    <span className="text-xs font-mono text-gray-400">
                      ({localSettings.sfxEnabled ? `${Math.round(localSettings.sfxVolume * 100)}%` : '음소거'})
                    </span>
                  </div>
                  <button
                    onClick={handleSfxToggle}
                    className={`px-3 py-1 rounded-xl font-mono text-xs font-bold transition cursor-pointer border ${
                      localSettings.sfxEnabled
                        ? 'bg-pink-500 text-white border-pink-400 shadow-[0_0_10px_rgba(255,0,127,0.4)]'
                        : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'
                    }`}
                  >
                    {localSettings.sfxEnabled ? '🔊 켜짐 (ON)' : '🔇 꺼짐 (OFF)'}
                  </button>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={localSettings.sfxEnabled ? localSettings.sfxVolume : 0}
                  onChange={(e) => handleSfxVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-pink-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Visuals */}
          <div>
            <div className="text-xs font-mono font-bold text-gray-400 mb-2 tracking-wider">
              화면 및 그래픽 효과
            </div>
            <div className="bg-black/40 p-4 rounded-2xl border border-gray-800 flex justify-between items-center">
              <div>
                <div className="text-sm font-mono text-gray-300">CRT 스캔라인 & 비네팅</div>
                <div className="text-[11px] text-gray-500">레트로 브라운관 모니터 질감 효과</div>
              </div>
              <button
                onClick={handleCrtToggle}
                className={`px-4 py-1.5 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
                  localSettings.crtEnabled
                    ? 'bg-cyan-500 text-black shadow-[0_0_12px_rgba(0,243,255,0.4)]'
                    : 'bg-gray-800 text-gray-400'
                }`}
              >
                {localSettings.crtEnabled ? '켜짐 (ON)' : '꺼짐 (OFF)'}
              </button>
            </div>
          </div>

          {/* Local Cache Backup & Restore (Zero-DB Architecture) */}
          <div>
            <div className="text-xs font-mono font-bold text-gray-400 mb-2 tracking-wider">
              로컬 캐시 백업 (Zero-DB 클라이언트 저장소)
            </div>
            <div className="bg-black/40 p-4 rounded-2xl border border-gray-800 space-y-3">
              <div className="text-[11px] font-mono text-emerald-300 flex items-center justify-between">
                <span>● 서버 DB 없이 브라우저 내 캐싱 중</span>
                <span className="text-gray-400">
                  전적 {cacheStats.matchHistoryCount}건 · {(cacheStats.estimatedBytes / 1024).toFixed(1)} KB
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="flex-1 bg-gray-900 hover:bg-gray-800 text-cyan-300 border border-cyan-500/40 rounded-xl py-2 font-mono text-xs font-bold cursor-pointer transition"
                >
                  💾 백업 내보내기 (JSON)
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 bg-gray-900 hover:bg-gray-800 text-pink-300 border border-pink-500/40 rounded-xl py-2 font-mono text-xs font-bold cursor-pointer transition"
                >
                  📂 백업 불러오기
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportBackupFile}
                  className="hidden"
                />
              </div>
              {backupNotice && (
                <div className="text-[11px] font-mono text-cyan-300 bg-cyan-950/60 border border-cyan-800 rounded-xl px-3 py-2">
                  {backupNotice}
                </div>
              )}
            </div>
          </div>

          {/* Key Control Guide */}
          <div>
            <div className="text-xs font-mono font-bold text-gray-400 mb-2 tracking-wider">
              키보드 조작키 안내
            </div>
            <div className="bg-black/40 p-4 rounded-2xl border border-gray-800 text-xs font-mono space-y-2 text-gray-300">
              <div className="flex justify-between">
                <span>1P (좌측 패들):</span>
                <span className="text-cyan-400 font-bold">[W] 위로 / [S] 아래로</span>
              </div>
              <div className="flex justify-between">
                <span>2P (우측 패들):</span>
                <span className="text-pink-400 font-bold">[▲] 위로 / [▼] 아래로</span>
              </div>
              <div className="flex justify-between">
                <span>일시정지 / 계속하기:</span>
                <span className="text-yellow-400 font-bold">[ESC] 또는 [SPACE]</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-gray-800 flex justify-between items-center shrink-0">
          <button
            onClick={handleResetData}
            className="text-xs font-mono text-red-500 hover:text-red-400 hover:underline cursor-pointer"
          >
            전체 데이터 초기화
          </button>
          <button
            onClick={() => {
              soundEngine.playButtonClick();
              onClose();
            }}
            className="bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs px-6 py-2.5 rounded-xl shadow-[0_0_15px_rgba(0,243,255,0.4)] transition cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
