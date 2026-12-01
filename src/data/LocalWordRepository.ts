import wordsData from './words.json';

export class LocalWordRepository {
  private words: Set<string>;
  private startsWithIndex: Map<string, string[]> = new Map();

  constructor() {
    this.words = new Set(wordsData.words);
    for (const word of this.words) {
      if (word.length === 0) continue;
      const start = word.charAt(0);
      let arr = this.startsWithIndex.get(start);
      if (!arr) {
        arr = [];
        this.startsWithIndex.set(start, arr);
      }
      arr.push(word);
    }
  }

  isValidWord(word: string): boolean {
    return this.words.has(word);
  }

  getWordsStartingWith(char: string): string[] {
    return this.startsWithIndex.get(char) || [];
  }

  getRandomWordStartingWith(char: string, usedWords: Set<string>): string | null {
    const candidates = this.getWordsStartingWith(char).filter(w => !usedWords.has(w));
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
}
