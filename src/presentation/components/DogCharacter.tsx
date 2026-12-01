import React from 'react';

interface DogCharacterProps {
  state: 'idle' | 'correct' | 'wrong' | 'hint' | 'pass';
  message: string | null;
  combo: number;
}

export const DogCharacter: React.FC<DogCharacterProps> = ({ state, message, combo }) => {
  // 상태에 따른 이모지 및 애니메이션 클래스 결정
  let emoji = '🐶';
  let animationClass = '';
  
  if (state === 'correct') {
    emoji = '🐶✨';
    animationClass = 'animate-bounce';
  } else if (state === 'wrong') {
    emoji = '🐶💦';
    animationClass = 'animate-pulse';
  } else if (state === 'hint') {
    emoji = '🐶💡';
    animationClass = 'animate-pulse';
  }

  // 기본 말풍선 메시지
  const displayMessage = message || (state === 'idle' ? '이 문제는 뭘까? 멍멍!' : 
                                      state === 'correct' ? '정답이야 멍멍!!' :
                                      state === 'wrong' ? '앗 틀렸어 멍멍 ㅠㅠ' : '');

  return (
    <div className="flex flex-col items-center justify-center my-6 relative">
      {/* 콤보 이펙트 */}
      {combo >= 3 && state === 'idle' && (
        <div className="absolute -top-4 text-orange-500 font-bold text-xl animate-bounce">
          🔥 {combo} Combo! 🔥
        </div>
      )}

      {/* 말풍선 */}
      <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border-2 border-pink-200 mb-4 relative max-w-xs text-center text-lg text-gray-700">
        {displayMessage}
        {/* 말풍선 꼬리 */}
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white border-b-2 border-r-2 border-pink-200 rotate-45"></div>
      </div>

      {/* 강아지 캐릭터 */}
      <div className={`text-7xl transition-transform ${animationClass}`}>
        {emoji}
      </div>
    </div>
  );
};
