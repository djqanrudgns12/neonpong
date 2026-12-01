import { useState, useEffect, useCallback } from 'react';
import { WordChainUseCase } from '../../usecases/WordChainUseCase';
import { LocalUserRepository } from '../../data/LocalUserRepository';
import type { UserData } from '../../domain/repositories/UserRepository';

const userRepo = new LocalUserRepository();

export type WordGameMode = 'beginner' | 'intermediate' | 'advanced' | null;

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user' | 'system';
  text: string;
}

export function useWordChainSession() {
  const [mode, setMode] = useState<WordGameMode>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());
  const [userLives, setUserLives] = useState(3);
  const [aiLives, setAiLives] = useState(3);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose' | null>(null);
  const [turn, setTurn] = useState<'user' | 'ai'>('user');
  const [turnNumber, setTurnNumber] = useState(1);
  const [userData, setUserData] = useState<UserData>({
    quizCoins: 0, quizPassTickets: 0, quizHintTickets: 0,
    wordCoins: 0, wordPassTickets: 0, wordReviveTickets: 0
  });

  useEffect(() => {
    void userRepo.getUserData().then(setUserData);
  }, []);

  const addMessage = useCallback((sender: 'ai' | 'user' | 'system', text: string) => {
    setMessages(prev => [...prev, { id: Math.random().toString(), sender, text }]);
  }, []);

  const handleUserDefeat = useCallback(() => {
    setIsGameOver(true);
    setGameResult('lose');
    addMessage('system', '유저 패배! 목숨을 모두 잃었습니다.');
  }, [addMessage]);

  const handleAiDefeat = useCallback(() => {
    setIsGameOver(true);
    setGameResult('win');
    addMessage('system', '🎉 승리! AI가 목숨을 모두 잃었습니다. (끝말잇기 코인 +2)');
    void userRepo.addWordCoins(2).then(() => {
      void userRepo.getUserData().then(setUserData);
    });
  }, [addMessage]);

  const startAiTurn = useCallback(
    (lastWord: string, currentUsedWords: Set<string>, currentMode: WordGameMode, currentTurn: number) => {
      setTurn('ai');
      addMessage('system', 'AI가 생각 중입니다...');

      setTimeout(() => {
        setMessages(prev => prev.filter(m => m.sender !== 'system'));

        const preventHanbang = currentTurn <= 5;
        let knowledgeLimit = 1.0;
        if (currentMode === 'beginner') knowledgeLimit = 0.5;
        else if (currentMode === 'intermediate') knowledgeLimit = 0.8;

        const aiWord = WordChainUseCase.getAiResponse(
          lastWord,
          currentUsedWords,
          preventHanbang,
          knowledgeLimit
        );

        if (aiWord) {
          addMessage('ai', aiWord);
          setUsedWords(prev => new Set(prev).add(aiWord));
          setTurn('user');
          setTurnNumber(prev => prev + 1);
        } else {
          addMessage('ai', '아... 모르겠다. (생명력 -1)');
          setAiLives(prev => {
            const nextLives = prev - 1;
            if (nextLives <= 0) {
              handleAiDefeat();
            } else {
              const newStart = WordChainUseCase.getAiResponse('가', currentUsedWords) || '가방';
              addMessage('system', 'AI가 목숨을 잃었습니다! 새로운 단어로 시작합니다.');
              addMessage('ai', newStart);
              setUsedWords(prevSet => new Set(prevSet).add(newStart));
              setTurn('user');
            }
            return nextLives;
          });
        }
      }, 1500);
    },
    [addMessage, handleAiDefeat]
  );

  const startGame = (selectedMode: WordGameMode) => {
    setMode(selectedMode);
    setMessages([]);
    setUsedWords(new Set());
    setIsGameOver(false);
    setGameResult(null);
    setTurnNumber(1);

    if (selectedMode === 'beginner') {
      setUserLives(3);
      setAiLives(2);
    } else if (selectedMode === 'intermediate') {
      setUserLives(2);
      setAiLives(2);
    } else if (selectedMode === 'advanced') {
      setUserLives(1);
      setAiLives(1);
    }

    addMessage('system', '끝말잇기를 시작합니다! 먼저 단어를 입력하세요.');
    setTurn('user');
  };

  const loseUserLife = useCallback(
    (reason: string) => {
      addMessage('system', `❌ ${reason} (목숨 -1)`);
      setUserLives(prev => {
        const nextLives = prev - 1;
        if (nextLives <= 0) {
          handleUserDefeat();
        }
        return nextLives;
      });
    },
    [addMessage, handleUserDefeat]
  );

  const submitWord = (word: string) => {
    if (turn !== 'user' || isGameOver) return;

    const cleanWord = word.trim();
    if (cleanWord.length < 2) {
      loseUserLife('두 글자 이상 입력하세요.');
      return;
    }

    if (usedWords.has(cleanWord)) {
      loseUserLife('이미 사용한 단어입니다.');
      return;
    }

    if (!WordChainUseCase.isWordInDictionary(cleanWord)) {
      addMessage('system', '⚠️ 사전에 없는 단어입니다. 다른 단어를 입력해주세요! (목숨 차감 안 됨)');
      return;
    }

    const userMessages = messages.filter(m => m.sender === 'user' || m.sender === 'ai');
    if (userMessages.length > 0) {
      const lastMsg = userMessages[userMessages.length - 1];
      if (!WordChainUseCase.isValidConnection(lastMsg.text, cleanWord)) {
        loseUserLife('끝말이 이어지지 않습니다.');
        return;
      }
    }

    if (turnNumber <= 5 && WordChainUseCase.isHanbangWord(cleanWord)) {
      addMessage('system', '⚠️ 처음 5턴 이내에는 한방단어를 사용할 수 없습니다! (목숨 차감 안 됨)');
      return;
    }

    const nextUsed = new Set(usedWords).add(cleanWord);
    addMessage('user', cleanWord);
    setUsedWords(nextUsed);
    startAiTurn(cleanWord, nextUsed, mode, turnNumber);
  };

  const usePassItem = async () => {
    if (turn !== 'user' || isGameOver || userData.wordPassTickets <= 0) return;
    if (await userRepo.useWordPassTicket()) {
      setUserData(await userRepo.getUserData());
      addMessage('system', '🎫 패스권 사용! (턴 넘어감)');
      const userMessages = messages.filter(m => m.sender === 'user' || m.sender === 'ai');
      const lastWord = userMessages.length > 0 ? userMessages[userMessages.length - 1].text : '사과';
      startAiTurn(lastWord, usedWords, mode, turnNumber);
    }
  };

  const useReviveItem = async () => {
    if (userData.wordReviveTickets <= 0) return;
    if (await userRepo.useWordReviveTicket()) {
      setUserData(await userRepo.getUserData());
      setUserLives(prev => prev + 1);
      addMessage('system', '💖 부활권 사용! (목숨 +1)');
    }
  };

  const buyWordPassTicket = async () => {
    if (await userRepo.spendWordCoins(15)) {
      await userRepo.addWordPassTicket();
      setUserData(await userRepo.getUserData());
    } else {
      alert('끝말잇기 코인이 부족합니다!');
    }
  };

  const buyWordReviveTicket = async () => {
    if (await userRepo.spendWordCoins(20)) {
      await userRepo.addWordReviveTicket();
      setUserData(await userRepo.getUserData());
    } else {
      alert('끝말잇기 코인이 부족합니다!');
    }
  };

  const resetGame = () => {
    setMode(null);
    setIsGameOver(false);
  };

  const giveUp = () => {
    if (turn !== 'user' || isGameOver) return;
    addMessage('system', '❌ 단어를 포기했습니다. (목숨 -1)');
    setUserLives(prev => {
      const nextLives = prev - 1;
      if (nextLives <= 0) {
        handleUserDefeat();
      } else {
        const newStart = WordChainUseCase.getAiResponse('가', usedWords) || '가방';
        addMessage('system', '새로운 단어로 다시 시작합니다.');
        addMessage('ai', newStart);
        setUsedWords(prevSet => new Set(prevSet).add(newStart));
        setTurn('user');
      }
      return nextLives;
    });
  };

  return {
    mode,
    messages,
    userLives,
    aiLives,
    isGameOver,
    gameResult,
    turn,
    userData,
    startGame,
    submitWord,
    usePassItem,
    useReviveItem,
    buyWordPassTicket,
    buyWordReviveTicket,
    resetGame,
    giveUp
  };
}
