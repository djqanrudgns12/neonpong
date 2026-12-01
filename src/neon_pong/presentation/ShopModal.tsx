import React, { useState } from 'react';
import type { UserProfile, ItemCategory } from '../domain/types';
import { SHOP_CATALOG } from '../data/catalog';
import { StorageService } from '../data/storage';
import { soundEngine } from '../audio/NeonSoundSynth';

interface ShopModalProps {
  userProfile: UserProfile;
  onProfileUpdate: (updated: UserProfile) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  userProfile,
  onProfileUpdate,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<ItemCategory>('PADDLE');
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredItems = SHOP_CATALOG.filter(item => item.category === activeTab);

  const handleBuy = (itemId: string) => {
    soundEngine.playButtonClick();
    const result = StorageService.buyItem(itemId);
    setFeedback(result.message);
    if (result.success) {
      // Auto equip after purchase
      const updated = StorageService.equipItem(itemId);
      onProfileUpdate(updated);
    }
  };

  const handleEquip = (itemId: string) => {
    soundEngine.playButtonClick();
    const updated = StorageService.equipItem(itemId);
    onProfileUpdate(updated);
    setFeedback('장착이 완료되었습니다!');
  };

  const isEquipped = (itemId: string, category: ItemCategory) => {
    if (category === 'PADDLE') return userProfile.equipped.paddle === itemId;
    if (category === 'TABLE') return userProfile.equipped.table === itemId;
    if (category === 'BALL_TRAIL') return userProfile.equipped.trail === itemId;
    return false;
  };

  const getRarityBadge = (rarity: string) => {
    switch (rarity) {
      case 'COMMON': return { text: '일반', style: 'bg-gray-800 text-gray-300 border-gray-600' };
      case 'RARE': return { text: '희귀', style: 'bg-blue-900/60 text-blue-300 border-blue-500' };
      case 'EPIC': return { text: '영웅', style: 'bg-purple-900/60 text-purple-300 border-purple-500' };
      case 'LEGENDARY': return { text: '전설', style: 'bg-yellow-900/60 text-yellow-300 border-yellow-500' };
      default: return { text: '일반', style: 'bg-gray-800 text-white' };
    }
  };

  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-[#07071a] border-2 border-cyan-500/50 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-[0_0_50px_rgba(0,243,255,0.3)] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-cyan-900/40 flex justify-between items-center bg-black/40">
          <div>
            <h2 className="text-2xl font-black italic tracking-wider text-cyan-400 font-mono drop-shadow-[0_0_10px_#00f3ff]">
              사이버 상점 & 락커룸
            </h2>
            <p className="text-xs text-gray-400 mt-1">스킨을 구매하고 장착하여 네온 아레나를 커스터마이징하세요.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-yellow-950/70 border border-yellow-500/40 px-4 py-1.5 rounded-full font-mono text-sm font-bold text-yellow-300 shadow-[0_0_10px_rgba(255,234,0,0.3)]">
              🪙 {userProfile.coins} 코인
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
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-gray-800 bg-black/30 px-6 pt-3 gap-2">
          {(['PADDLE', 'TABLE', 'BALL_TRAIL'] as ItemCategory[]).map(cat => (
            <button
              key={cat}
              onClick={() => {
                soundEngine.playButtonClick();
                setActiveTab(cat);
                setFeedback(null);
              }}
              className={`px-6 py-2.5 font-mono text-xs font-bold rounded-t-xl transition cursor-pointer ${
                activeTab === cat
                  ? 'bg-cyan-950/60 text-cyan-400 border-t-2 border-cyan-400 shadow-[0_-2px_10px_rgba(0,243,255,0.3)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {cat === 'PADDLE' ? '🏓 패들 스킨' : cat === 'TABLE' ? '🌌 아레나 탁구대' : '⚡ 볼 트레일 이펙트'}
            </button>
          ))}
        </div>

        {/* Toast / Feedback */}
        {feedback && (
          <div className="bg-cyan-950/80 text-cyan-300 text-center py-2 text-xs font-mono border-b border-cyan-800 animate-pulse">
            {feedback}
          </div>
        )}

        {/* Item List Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          {filteredItems.map(item => {
            const owned = userProfile.inventory.includes(item.id);
            const equipped = isEquipped(item.id, item.category);
            const badge = getRarityBadge(item.rarity);

            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  equipped
                    ? 'bg-cyan-950/30 border-cyan-400 shadow-[0_0_15px_rgba(0,243,255,0.25)]'
                    : owned
                    ? 'bg-gray-900/40 border-gray-700 hover:border-gray-500'
                    : 'bg-black/40 border-gray-800 hover:border-cyan-700'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-white font-mono text-sm">{item.name}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${badge.style}`}>
                      {badge.text}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 mb-3">{item.description}</p>

                  {/* Visual Preview Box */}
                  <div className="h-16 rounded-xl bg-black/60 border border-gray-800 flex items-center justify-center mb-3 relative overflow-hidden">
                    {item.category === 'PADDLE' && (
                      <div
                        className="w-4 h-11 rounded-md"
                        style={{
                          backgroundColor: item.style.primaryColor,
                          boxShadow: `0 0 ${item.style.glowStrength}px ${item.style.glowColor}`
                        }}
                      />
                    )}
                    {item.category === 'TABLE' && (
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{ backgroundColor: item.style.primaryColor }}
                      >
                        <div
                          className="w-16 h-8 border border-dashed rounded"
                          style={{ borderColor: item.style.glowColor }}
                        />
                      </div>
                    )}
                    {item.category === 'BALL_TRAIL' && (
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full opacity-30" style={{ backgroundColor: item.style.primaryColor }} />
                        <div className="w-3 h-3 rounded-full opacity-60" style={{ backgroundColor: item.style.primaryColor }} />
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{
                            backgroundColor: '#ffffff',
                            boxShadow: `0 0 ${item.style.glowStrength}px ${item.style.glowColor}`
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Action Button */}
                <div className="pt-2 flex justify-between items-center">
                  <div className="font-mono text-xs">
                    {owned ? (
                      <span className="text-gray-400">보유 중</span>
                    ) : item.price === 0 ? (
                      <span className="text-green-400 font-bold">무료 지급</span>
                    ) : (
                      <span className="text-yellow-400 font-bold">{item.price} 코인 🪙</span>
                    )}
                  </div>

                  {equipped ? (
                    <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950 px-3 py-1.5 rounded-lg border border-cyan-500/50">
                      ✓ 장착 중
                    </span>
                  ) : owned ? (
                    <button
                      onClick={() => handleEquip(item.id)}
                      className="text-xs font-mono font-bold bg-gray-800 hover:bg-cyan-900 text-cyan-300 px-4 py-1.5 rounded-lg border border-gray-600 hover:border-cyan-400 transition cursor-pointer"
                    >
                      장착하기
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuy(item.id)}
                      className="text-xs font-mono font-bold bg-cyan-500 hover:bg-cyan-400 text-black px-4 py-1.5 rounded-lg shadow-[0_0_10px_rgba(0,243,255,0.4)] transition cursor-pointer"
                    >
                      구매하기
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
