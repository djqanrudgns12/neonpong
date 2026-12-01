import { LocalWordRepository } from '../data/LocalWordRepository';

const wordRepo = new LocalWordRepository();

export class WordChainUseCase {
  
  // 한국어 두음법칙 변환기 (간단한 버전: ㄹ->ㄴ/ㅇ, ㄴ->ㅇ)
  static applyDueumBopchik(char: string): string[] {
    const results: string[] = [];
    const code = char.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) return []; // Not a hangul syllable
    
    const cho = Math.floor(code / (21 * 28));
    const jung = Math.floor((code % (21 * 28)) / 28);
    const jong = code % 28;

    // ㄹ (5)
    if (cho === 5) {
      // ㅣ(20), ㅑ(2), ㅕ(6), ㅖ(7), ㅛ(12), ㅠ(17) -> ㅇ (11)
      if ([20, 2, 6, 7, 12, 17].includes(jung)) {
        results.push(String.fromCharCode(0xAC00 + (11 * 21 * 28) + (jung * 28) + jong));
        // 게임 허용 룰: ㄹ -> ㄴ 변환도 추가 (예: 륨 -> 늄)
        results.push(String.fromCharCode(0xAC00 + (2 * 21 * 28) + (jung * 28) + jong));
      } else {
        // 그 외의 모음: ㄹ -> ㄴ (2)
        results.push(String.fromCharCode(0xAC00 + (2 * 21 * 28) + (jung * 28) + jong));
      }
    }
    // ㄴ (2)
    else if (cho === 2) {
      // ㅣ(20), ㅑ(2), ㅕ(6), ㅖ(7), ㅛ(12), ㅠ(17) -> ㅇ (11)
      if ([20, 2, 6, 7, 12, 17].includes(jung)) {
        results.push(String.fromCharCode(0xAC00 + (11 * 21 * 28) + (jung * 28) + jong));
      }
    }

    return results;
  }

  static isValidConnection(prevWord: string, nextWord: string): boolean {
    if (!prevWord) return true;
    const lastChar = prevWord.charAt(prevWord.length - 1);
    const firstChar = nextWord.charAt(0);
    
    if (lastChar === firstChar) return true;
    
    const allowedInitialSounds = this.applyDueumBopchik(lastChar);
    return allowedInitialSounds.includes(firstChar);
  }

  static isWordInDictionary(word: string): boolean {
    return wordRepo.isValidWord(word);
  }

  static isHanbangWord(word: string): boolean {
    const lastChar = word.charAt(word.length - 1);
    const possibleStarts = [lastChar, ...this.applyDueumBopchik(lastChar)];
    
    for (const startChar of possibleStarts) {
      if (wordRepo.getWordsStartingWith(startChar).length > 0) return false;
    }
    return true;
  }

  static getAiResponse(prevWord: string, usedWords: Set<string>, preventHanbang: boolean = false, aiKnowledgeLimit: number = 1.0): string | null {
    const lastChar = prevWord.charAt(prevWord.length - 1);
    const possibleStarts = [lastChar, ...this.applyDueumBopchik(lastChar)];

    for (const startChar of possibleStarts) {
      let candidates = wordRepo.getWordsStartingWith(startChar).filter(w => !usedWords.has(w));
      
      if (preventHanbang) {
        candidates = candidates.filter(w => !this.isHanbangWord(w));
      }

      if (aiKnowledgeLimit < 1.0) {
        candidates = candidates.filter(w => {
          let hash = 0;
          for (let i = 0; i < w.length; i++) {
            hash = (hash << 5) - hash + w.charCodeAt(i);
            hash |= 0;
          }
          const normalizedHash = Math.abs(hash) / 2147483647;
          return normalizedHash <= aiKnowledgeLimit;
        });
      }

      if (candidates.length > 0) {
        return candidates[Math.floor(Math.random() * candidates.length)];
      }
    }
    return null;
  }
}
