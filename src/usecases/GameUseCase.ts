
export class GameUseCase {
  // 초성 추출기 (한글)
  static getChosung(text: string): string {
    const cho = [
      'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
    ];
    let result = '';
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i) - 44032;
      if (code > -1 && code < 11172) {
        result += cho[Math.floor(code / 588)];
      } else {
        result += text.charAt(i);
      }
    }
    return result;
  }

  // 정답 판별 (공백 무시, 대소문자 무시)
  static checkAnswer(input: string, answer: string): boolean {
    const normalize = (str: string) => str.replace(/\s+/g, '').toLowerCase();
    return normalize(input) === normalize(answer);
  }

  // 결과에 따른 피드백 등급 메시지
  static getFeedbackMessage(score: number, _total: number): { text: string, type: 'beginner' | 'intermediate' | 'advanced' | 'master' } {
    void _total;
    if (score <= 10) return { text: '이하는 더 노력해봐요!(초보)', type: 'beginner' };
    if (score <= 15) return { text: '꽤 잘하네요!(중수)', type: 'intermediate' };
    if (score <= 20) return { text: '엄청 잘해요!(고수)', type: 'advanced' };
    return { text: '만점!!!!(초고수)', type: 'master' };
  }
}
