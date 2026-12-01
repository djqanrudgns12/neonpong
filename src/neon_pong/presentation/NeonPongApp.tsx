import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { AppSettings, GameMode, GameState, MatchStats, UserProfile } from '../domain/types';
import { INITIAL_BALL_SPEED, PhysicsEngine } from '../domain/PhysicsEngine';
import { AIDriver } from '../domain/AIDriver';
import { soundEngine } from '../audio/NeonSoundSynth';
import { StorageService } from '../data/storage';
import { SHOP_CATALOG } from '../data/catalog';
import { NeonCanvas } from './NeonCanvas';
import { GameHUD } from './GameHUD';
import { LobbyScreen } from './LobbyScreen';
import { ShopModal } from './ShopModal';
import { SettingsModal } from './SettingsModal';
import { GameOverModal } from './GameOverModal';
import { MatchHistoryModal } from './MatchHistoryModal';

const WINNING_SCORE = 5;

const DEFAULT_TABLE_SKIN =
  SHOP_CATALOG.find(item => item.category === 'TABLE') ?? SHOP_CATALOG[0];
const DEFAULT_PADDLE_SKIN =
  SHOP_CATALOG.find(item => item.category === 'PADDLE') ?? SHOP_CATALOG[0];
const DEFAULT_TRAIL_SKIN =
  SHOP_CATALOG.find(item => item.category === 'BALL_TRAIL') ?? SHOP_CATALOG[0];

interface NeonTestHelper {
  getPhysics: () => PhysicsEngine;
  startGame: (mode?: GameMode) => void;
  armP1Special: () => void;
  fireSpecialBallDemo: () => void;
}

interface WindowWithNeonTest extends Window {
  __neonTest?: NeonTestHelper;
}

type MovementToken = 'KeyW' | 'KeyS' | 'ArrowUp' | 'ArrowDown';

function resolveMovementTokens(e: KeyboardEvent): MovementToken[] {
  const tokens: MovementToken[] = [];
  const keyLower = typeof e.key === 'string' ? e.key.toLowerCase() : '';

  if (
    e.code === 'KeyW' ||
    keyLower === 'w' ||
    e.key === 'ㅈ' ||
    e.key === 'ㅉ' ||
    e.keyCode === 87
  ) {
    tokens.push('KeyW');
  }
  if (
    e.code === 'KeyS' ||
    keyLower === 's' ||
    e.key === 'ㄴ' ||
    e.keyCode === 83
  ) {
    tokens.push('KeyS');
  }
  if (e.code === 'ArrowUp' || e.key === 'ArrowUp' || e.keyCode === 38) {
    tokens.push('ArrowUp');
  }
  if (e.code === 'ArrowDown' || e.key === 'ArrowDown' || e.keyCode === 40) {
    tokens.push('ArrowDown');
  }

  return tokens;
}

export const NeonPongApp: React.FC = () => {
  // Persistence state (Local-Only Cache: Memory + LocalStorage + IndexedDB mirror)
  const [userProfile, setUserProfile] = useState<UserProfile>(() => StorageService.getUserProfile());
  const [settings, setSettings] = useState<AppSettings>(() => StorageService.getSettings());

  // UI state
  const [gameState, setGameState] = useState<GameState>('LOBBY');
  const [showShop, setShowShop] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Hydrate from IndexedDB mirror and subscribe to cross-tab local cache updates
  useEffect(() => {
    void StorageService.initializeLocalCache().then((restored) => {
      if (restored) {
        setUserProfile(StorageService.getUserProfile());
        setSettings(StorageService.getSettings());
      }
    });

    const unsubscribe = StorageService.subscribe(() => {
      setUserProfile(StorageService.getUserProfile());
      setSettings(StorageService.getSettings());
    });

    return unsubscribe;
  }, []);

  // Synchronize audio engine with persisted settings
  useEffect(() => {
    soundEngine.bgmEnabled = settings.bgmEnabled;
    soundEngine.bgmVolume = settings.bgmVolume;
    soundEngine.sfxEnabled = settings.sfxEnabled;
    soundEngine.sfxVolume = settings.sfxVolume;

    if (!settings.bgmEnabled || settings.bgmVolume <= 0) {
      soundEngine.stopAllBGM();
    }
  }, [settings]);

  // Match stats & HUD speed readout
  const [stats, setStats] = useState<MatchStats>({
    p1Score: 0,
    p2Score: 0,
    winningScore: WINNING_SCORE,
    rallyCount: 0,
    maxRallyCount: 0,
    gameMode: 'AI_NORMAL',
    winner: null,
    coinsEarned: 0
  });
  const [ballSpeed, setBallSpeed] = useState<number>(INITIAL_BALL_SPEED);

  // Special Attack states (Triggered once per player when exact 2-point difference occurs)
  const [p1SpecialCharges, setP1SpecialCharges] = useState(0);
  const [p2SpecialCharges, setP2SpecialCharges] = useState(0);
  const [p1SpecialArmed, setP1SpecialArmed] = useState(false);
  const [p2SpecialArmed, setP2SpecialArmed] = useState(false);
  const awardedDeficitMilestones = useRef<Set<string>>(new Set());
  const p1SpecialUsedRef = useRef<boolean>(false);
  const p2SpecialUsedRef = useRef<boolean>(false);
  const p1SpecialChargesRef = useRef<number>(0);
  const p2SpecialChargesRef = useRef<number>(0);

  // Game Engine Instance & Refs
  const physicsRef = useRef<PhysicsEngine | null>(null);
  const getPhysics = useCallback((): PhysicsEngine => {
    if (!physicsRef.current) {
      physicsRef.current = new PhysicsEngine();
    }
    return physicsRef.current;
  }, []);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const aiRef = useRef<AIDriver>(new AIDriver());
  const activeKeys = useRef<Set<MovementToken>>(new Set());
  const lastP1DirRef = useRef<-1 | 1 | 0>(0);
  const lastP2DirRef = useRef<-1 | 1 | 0>(0);
  const lastTimeRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const pendingTimerRef = useRef<number | null>(null);
  const matchStartTimeRef = useRef<number>(0);
  const statsRef = useRef<MatchStats>(stats);
  const gameStateRef = useRef<GameState>(gameState);
  const showModalRef = useRef<boolean>(false);
  const demoStartedRef = useRef<boolean>(false);

  const setGameStateSynced = useCallback((next: GameState | ((prev: GameState) => GameState)) => {
    setGameState(prev => {
      const resolved = typeof next === 'function' ? next(prev) : next;
      gameStateRef.current = resolved;
      return resolved;
    });
  }, []);

  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  useEffect(() => {
    gameStateRef.current = gameState;
    if (gameState === 'COUNTDOWN' || gameState === 'IN_PLAY') {
      if (document.activeElement instanceof HTMLElement && document.activeElement !== containerRef.current) {
        document.activeElement.blur();
      }
      containerRef.current?.focus({ preventScroll: true });
    }
  }, [gameState]);

  useEffect(() => {
    showModalRef.current = showShop || showHistory || showSettings;
  }, [showShop, showHistory, showSettings]);

  const clearPendingTimer = useCallback(() => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimer();
  }, [clearPendingTimer]);

  // Equipped Skins lookup (category-safe fallbacks)
  const equippedTable =
    SHOP_CATALOG.find(i => i.id === userProfile.equipped.table && i.category === 'TABLE') ??
    DEFAULT_TABLE_SKIN;
  const equippedPaddle =
    SHOP_CATALOG.find(i => i.id === userProfile.equipped.paddle && i.category === 'PADDLE') ??
    DEFAULT_PADDLE_SKIN;
  const equippedTrail =
    SHOP_CATALOG.find(i => i.id === userProfile.equipped.trail && i.category === 'BALL_TRAIL') ??
    DEFAULT_TRAIL_SKIN;
  const equippedTrailGlowRef = useRef<string>(equippedTrail.style.glowColor);

  useEffect(() => {
    equippedTrailGlowRef.current = equippedTrail.style.glowColor;
  }, [equippedTrail.style.glowColor]);

  const syncDeficitSpecialState = useCallback(
    (p1Score: number, p2Score: number, gameMode: GameMode) => {
      const physics = getPhysics();
      const diff = p2Score - p1Score;

      if (diff === 2) {
        // P1 trails by EXACTLY 2 points (strictly 1 use per match)
        if (!p1SpecialUsedRef.current) {
          const milestoneKey = `p1-gap2-${p1Score}-${p2Score}`;
          if (!awardedDeficitMilestones.current.has(milestoneKey)) {
            awardedDeficitMilestones.current.add(milestoneKey);
            soundEngine.playSpecialCharged();
            physics.addFloatingText('🔥 정확히 2점차! 특수공격 충전됨!', 1920 / 2, 1080 / 2 - 120, '#00f3ff');
          }
          if (!physics.p1SpecialArmed) {
            setP1SpecialCharges(1);
            p1SpecialChargesRef.current = 1;
          }
        } else {
          setP1SpecialCharges(0);
          p1SpecialChargesRef.current = 0;
          setP1SpecialArmed(false);
          physics.p1SpecialArmed = false;
        }
        setP2SpecialCharges(0);
        p2SpecialChargesRef.current = 0;
        setP2SpecialArmed(false);
        physics.p2SpecialArmed = false;
      } else if (diff === -2) {
        // P2 / AI trails by EXACTLY 2 points (strictly 1 use per match)
        if (!p2SpecialUsedRef.current) {
          const milestoneKey = `p2-gap2-${p1Score}-${p2Score}`;
          if (!awardedDeficitMilestones.current.has(milestoneKey)) {
            awardedDeficitMilestones.current.add(milestoneKey);
            soundEngine.playSpecialCharged();
            physics.addFloatingText('⚡ 상대 정확히 2점차 열세! 특수공격 충전됨!', 1920 / 2, 1080 / 2 - 120, '#ff007f');
          }
          if (gameMode !== 'LOCAL_PVP') {
            physics.p2SpecialArmed = true;
            setP2SpecialArmed(true);
            setP2SpecialCharges(0);
            p2SpecialChargesRef.current = 0;
          } else if (!physics.p2SpecialArmed) {
            setP2SpecialCharges(1);
            p2SpecialChargesRef.current = 1;
          }
        } else {
          setP2SpecialCharges(0);
          p2SpecialChargesRef.current = 0;
          setP2SpecialArmed(false);
          physics.p2SpecialArmed = false;
        }
        setP1SpecialCharges(0);
        p1SpecialChargesRef.current = 0;
        setP1SpecialArmed(false);
        physics.p1SpecialArmed = false;
      } else {
        setP1SpecialCharges(0);
        p1SpecialChargesRef.current = 0;
        setP2SpecialCharges(0);
        p2SpecialChargesRef.current = 0;
        setP1SpecialArmed(false);
        setP2SpecialArmed(false);
        physics.p1SpecialArmed = false;
        physics.p2SpecialArmed = false;
      }
    },
    [getPhysics]
  );

  // Start or Serve a round
  const serveRound = useCallback(
    (servingTo: 1 | 2 = 1) => {
      const physics = getPhysics();
      clearPendingTimer();
      setGameStateSynced('COUNTDOWN');
      physics.ball.vx = 0;
      physics.ball.vy = 0;
      physics.ball.x = 1920 / 2;
      physics.ball.y = 1080 / 2;
      setBallSpeed(INITIAL_BALL_SPEED);

      pendingTimerRef.current = window.setTimeout(() => {
        pendingTimerRef.current = null;
        physics.resetBall(servingTo);
        setBallSpeed(Math.round(physics.ball.speed));
        setGameStateSynced('IN_PLAY');
        setStats(prev => {
          const updated = { ...prev, rallyCount: 0 };
          statsRef.current = updated;
          return updated;
        });
      }, 900);
    },
    [clearPendingTimer, getPhysics, setGameStateSynced]
  );

  // Start new match
  const handleStartGame = useCallback(
    (mode: GameMode) => {
      const physics = getPhysics();
      clearPendingTimer();
      physics.resetForNewMatch();
      aiRef.current = new AIDriver();
      activeKeys.current.clear();
      lastP1DirRef.current = 0;
      lastP2DirRef.current = 0;
      p1SpecialUsedRef.current = false;
      p2SpecialUsedRef.current = false;
      p1SpecialChargesRef.current = 0;
      p2SpecialChargesRef.current = 0;
      matchStartTimeRef.current = Date.now();
      setP1SpecialCharges(0);
      setP2SpecialCharges(0);
      setP1SpecialArmed(false);
      setP2SpecialArmed(false);
      setBallSpeed(INITIAL_BALL_SPEED);
      awardedDeficitMilestones.current.clear();

      const freshStats: MatchStats = {
        p1Score: 0,
        p2Score: 0,
        winningScore: WINNING_SCORE,
        rallyCount: 0,
        maxRallyCount: 0,
        gameMode: mode,
        winner: null,
        coinsEarned: 0
      };
      statsRef.current = freshStats;
      setStats(freshStats);

      soundEngine.stopLobbyBGM();
      if (settings.bgmEnabled && settings.bgmVolume > 0) {
        soundEngine.startRetroBGM();
      }

      serveRound(1);
    },
    [clearPendingTimer, getPhysics, serveRound, settings.bgmEnabled, settings.bgmVolume]
  );

  // Special Attack Trigger Callbacks (Guaranteed exact 2-point difference & 1 use per match)
  const handleTriggerP1Special = useCallback(() => {
    const physics = getPhysics();
    const curr = statsRef.current;
    const isExactTwoPointsBehind = curr.p2Score - curr.p1Score === 2;
    if (
      isExactTwoPointsBehind &&
      !p1SpecialUsedRef.current &&
      p1SpecialChargesRef.current > 0 &&
      !physics.p1SpecialArmed
    ) {
      physics.p1SpecialArmed = true;
      setP1SpecialArmed(true);
      p1SpecialChargesRef.current = 0;
      setP1SpecialCharges(0);
      soundEngine.playSpecialCharged();
    }
  }, [getPhysics]);

  const handleTriggerP2Special = useCallback(() => {
    const physics = getPhysics();
    const curr = statsRef.current;
    const isExactTwoPointsBehind = curr.p1Score - curr.p2Score === 2;
    if (
      isExactTwoPointsBehind &&
      !p2SpecialUsedRef.current &&
      p2SpecialChargesRef.current > 0 &&
      !physics.p2SpecialArmed
    ) {
      physics.p2SpecialArmed = true;
      setP2SpecialArmed(true);
      p2SpecialChargesRef.current = 0;
      setP2SpecialCharges(0);
      soundEngine.playSpecialCharged();
    }
  }, [getPhysics]);

  const handlePauseToggle = useCallback(() => {
    setGameStateSynced(prev => {
      if (prev === 'IN_PLAY') {
        soundEngine.playButtonClick();
        return 'PAUSED';
      }
      if (prev === 'PAUSED') {
        soundEngine.playButtonClick();
        return 'IN_PLAY';
      }
      return prev;
    });
  }, [setGameStateSynced]);

  const handleExitToLobby = useCallback(() => {
    clearPendingTimer();
    activeKeys.current.clear();
    lastP1DirRef.current = 0;
    lastP2DirRef.current = 0;
    soundEngine.playButtonClick();
    soundEngine.stopRetroBGM();
    if (settings.bgmEnabled && settings.bgmVolume > 0) {
      soundEngine.startLobbyBGM();
    }
    setGameStateSynced('LOBBY');
  }, [clearPendingTimer, setGameStateSynced, settings.bgmEnabled, settings.bgmVolume]);

  // Expose test helper on window for automated verification
  useEffect(() => {
    const win = window as WindowWithNeonTest;
    win.__neonTest = {
      getPhysics,
      startGame: (mode: GameMode = 'AI_EASY') => handleStartGame(mode),
      armP1Special: () => {
        const physics = getPhysics();
        setP1SpecialCharges(1);
        physics.p1SpecialArmed = true;
        setP1SpecialArmed(true);
        soundEngine.playSpecialCharged();
      },
      fireSpecialBallDemo: () => {
        const physics = getPhysics();
        physics.isSpecialBall = true;
        physics.specialBallColor = '#00ffff';
        physics.ball.speed = 2400;
        physics.ball.vx = 2200;
        physics.ball.vy = 280;
        physics.ball.x = 350;
        physics.ball.y = 520;
        setBallSpeed(2400);
        physics.spawnShockwave(350, 520, '#00ffff', 420);
        physics.spawnHitParticles(350, 520, '#00ffff', 50, 2.5);
        physics.addFloatingText('🔥 P1 초광속 하이퍼 스매시!!', 1920 / 2, 1080 / 2 - 100, '#00f3ff');
      }
    };
    return () => {
      delete win.__neonTest;
    };
  }, [getPhysics, handleStartGame]);

  // Automated special attack visual demo mode via ?demo=special
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') !== 'special' || demoStartedRef.current) return;
    demoStartedRef.current = true;

    const bootTimer = window.setTimeout(() => {
      handleStartGame('AI_EASY');
    }, 0);

    const timer = window.setTimeout(() => {
      const physics = getPhysics();
      physics.isSpecialBall = true;
      physics.specialBallColor = '#00ffff';
      physics.ball.speed = 1500;
      physics.ball.vx = 1400;
      physics.ball.vy = 220;
      physics.ball.x = 850;
      physics.ball.y = 540;
      setBallSpeed(1500);
      physics.spawnShockwave(850, 540, '#00ffff', 420);
      physics.spawnHitParticles(850, 540, '#00ffff', 50, 2.5);
      physics.addFloatingText('🔥 초광속 하이퍼 스매시!!', 1920 / 2, 1080 / 2 - 100, '#00f3ff');
    }, 1000);

    const interval = window.setInterval(() => {
      const physics = getPhysics();
      if (!physics.isSpecialBall) {
        physics.isSpecialBall = true;
        physics.specialBallColor = '#00ffff';
        physics.ball.speed = 1500;
      }
    }, 600);

    return () => {
      window.clearTimeout(bootTimer);
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, [getPhysics, handleStartGame]);

  // Persistent Keyboard Event Listeners (Korean IME-safe + Capture phase + Focus-safe)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Allow typing normally inside modal inputs (e.g. nickname input in SettingsModal)
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (showModalRef.current) {
        return;
      }

      soundEngine.unlockAudio();

      const tokens = resolveMovementTokens(e);
      const currState = gameStateRef.current;
      const inMatch = currState !== 'LOBBY' && currState !== 'GAME_OVER';

      if (
        ['PageUp', 'PageDown', 'Home', 'End', 'Space', 'ArrowUp', 'ArrowDown'].includes(e.code) ||
        (inMatch && (tokens.length > 0 || e.key === ' '))
      ) {
        e.preventDefault();
      }

      if (e.code === 'PageUp' || e.code === 'PageDown') {
        return;
      }

      const currMode = statsRef.current.gameMode;
      const allowArrowForP1 = currMode !== 'LOCAL_PVP';

      for (const token of tokens) {
        activeKeys.current.add(token);
        if (token === 'KeyW' || (allowArrowForP1 && token === 'ArrowUp')) {
          lastP1DirRef.current = -1;
        } else if (token === 'KeyS' || (allowArrowForP1 && token === 'ArrowDown')) {
          lastP1DirRef.current = 1;
        }

        if (token === 'ArrowUp') {
          lastP2DirRef.current = -1;
        } else if (token === 'ArrowDown') {
          lastP2DirRef.current = 1;
        }
      }

      const physics = getPhysics();

      if (e.code === 'Space' || e.key === ' ' || e.keyCode === 32) {
        if (currState === 'IN_PLAY' && p1SpecialChargesRef.current > 0 && !physics.p1SpecialArmed) {
          handleTriggerP1Special();
          return;
        }
        if (currState === 'PAUSED') {
          handlePauseToggle();
          return;
        }
      }

      if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        if (
          currState === 'IN_PLAY' &&
          currMode === 'LOCAL_PVP' &&
          p2SpecialChargesRef.current > 0 &&
          !physics.p2SpecialArmed
        ) {
          handleTriggerP2Special();
          return;
        }
      }

      if (e.code === 'Escape') {
        handlePauseToggle();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'PageUp' || e.code === 'PageDown') {
        e.preventDefault();
        return;
      }
      const tokens = resolveMovementTokens(e);
      for (const token of tokens) {
        activeKeys.current.delete(token);
      }
    };

    const clearHeldKeys = () => {
      activeKeys.current.clear();
      lastP1DirRef.current = 0;
      lastP2DirRef.current = 0;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearHeldKeys();
      }
    };

    const handlePointerDown = () => {
      soundEngine.unlockAudio();
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true, passive: false });
    window.addEventListener('keyup', handleKeyUp, { capture: true, passive: false });
    window.addEventListener('blur', clearHeldKeys);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pointerdown', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
      window.removeEventListener('blur', clearHeldKeys);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [getPhysics, handlePauseToggle, handleTriggerP1Special, handleTriggerP2Special]);

  // Continuous Main Game Loop (No restart stutter across state changes)
  useEffect(() => {
    let isRunning = true;
    const physics = getPhysics();

    const loop = (now: number) => {
      if (!isRunning) return;

      if (lastTimeRef.current === 0) {
        lastTimeRef.current = now;
        animFrameRef.current = requestAnimationFrame(loop);
        return;
      }

      const rawDt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      if (!Number.isFinite(rawDt) || rawDt <= 0) {
        animFrameRef.current = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const currState = gameStateRef.current;
      const currentStats = statsRef.current;
      const canControlPaddles =
        !showModalRef.current &&
        (currState === 'IN_PLAY' || currState === 'COUNTDOWN' || currState === 'POINT_SCORED');

      if (canControlPaddles) {
        let p1Move: -1 | 0 | 1 = 0;
        const allowArrowForP1 = currentStats.gameMode !== 'LOCAL_PVP';
        const upPressed =
          activeKeys.current.has('KeyW') || (allowArrowForP1 && activeKeys.current.has('ArrowUp'));
        const downPressed =
          activeKeys.current.has('KeyS') || (allowArrowForP1 && activeKeys.current.has('ArrowDown'));

        if (upPressed && downPressed) {
          p1Move = lastP1DirRef.current !== 0 ? lastP1DirRef.current : -1;
        } else if (upPressed) {
          p1Move = -1;
        } else if (downPressed) {
          p1Move = 1;
        }

        let p2Move: -1 | 0 | 1 = 0;
        if (currentStats.gameMode === 'LOCAL_PVP') {
          const p2Up = activeKeys.current.has('ArrowUp');
          const p2Down = activeKeys.current.has('ArrowDown');
          if (p2Up && p2Down) {
            p2Move = lastP2DirRef.current !== 0 ? lastP2DirRef.current : -1;
          } else if (p2Up) {
            p2Move = -1;
          } else if (p2Down) {
            p2Move = 1;
          }
        } else if (currState === 'IN_PLAY') {
          p2Move = aiRef.current.update(physics.ball, physics.p2, currentStats.gameMode, now);
        }

        physics.updatePaddles(p1Move, p2Move, dt);
      } else {
        physics.updatePaddles(0, 0, dt);
      }

      if (currState === 'IN_PLAY' && !showModalRef.current) {
        const event = physics.step(dt, equippedTrailGlowRef.current);

        if (event) {
          if (event.type === 'PADDLE_HIT') {
            if (event.isSpecialSmash) {
              soundEngine.playSpecialSmash();
              if (event.smashPlayer === 'P1') {
                p1SpecialUsedRef.current = true;
              } else if (event.smashPlayer === 'P2') {
                p2SpecialUsedRef.current = true;
              }
            } else {
              soundEngine.playPaddleHit(event.pitchMultiplier || 1.0);
            }
            setBallSpeed(Math.round(physics.ball.speed));
            setP1SpecialArmed(physics.p1SpecialArmed);
            setP2SpecialArmed(physics.p2SpecialArmed);
            setStats(prev => ({
              ...prev,
              rallyCount: physics.rallyCount,
              maxRallyCount: physics.maxRallyCount
            }));
          } else if (event.type === 'WALL_HIT') {
            soundEngine.playWallHit();
          } else if (event.type === 'GOAL_P1' || event.type === 'GOAL_P2') {
            soundEngine.playScoreExplosion();
            setGameStateSynced('POINT_SCORED');

            const isP1Goal = event.type === 'GOAL_P1';
            const newP1 = isP1Goal ? currentStats.p1Score + 1 : currentStats.p1Score;
            const newP2 = !isP1Goal ? currentStats.p2Score + 1 : currentStats.p2Score;
            const matchMaxRally = physics.maxRallyCount;

            if (newP1 >= WINNING_SCORE || newP2 >= WINNING_SCORE) {
              const winner: 'P1' | 'P2' = newP1 >= WINNING_SCORE ? 'P1' : 'P2';
              const isP1Win = winner === 'P1';
              const coinsReward = currentStats.gameMode === 'LOCAL_PVP' ? 0 : isP1Win ? 100 : 20;
              const durationSeconds = Math.max(
                1,
                Math.round((Date.now() - matchStartTimeRef.current) / 1000)
              );

              const finishedStats: MatchStats = {
                ...currentStats,
                p1Score: newP1,
                p2Score: newP2,
                maxRallyCount: matchMaxRally,
                winner,
                coinsEarned: coinsReward
              };
              statsRef.current = finishedStats;
              setStats(finishedStats);

              // Clear any remaining armed state at match end
              setP1SpecialCharges(0);
              p1SpecialChargesRef.current = 0;
              setP2SpecialCharges(0);
              p2SpecialChargesRef.current = 0;
              setP1SpecialArmed(false);
              setP2SpecialArmed(false);
              physics.p1SpecialArmed = false;
              physics.p2SpecialArmed = false;

              clearPendingTimer();
              pendingTimerRef.current = window.setTimeout(() => {
                pendingTimerRef.current = null;
                const updatedProfile = StorageService.recordMatchResult(isP1Win, coinsReward, {
                  mode: currentStats.gameMode,
                  p1Score: newP1,
                  p2Score: newP2,
                  winner,
                  maxRally: matchMaxRally,
                  durationSeconds
                });
                setUserProfile(updatedProfile);
                setGameStateSynced('GAME_OVER');
                soundEngine.stopRetroBGM();
                if (isP1Win) {
                  soundEngine.playWinFanfare();
                } else {
                  soundEngine.playLoseSound();
                }
              }, 800);
            } else {
              const updatedStats: MatchStats = {
                ...currentStats,
                p1Score: newP1,
                p2Score: newP2,
                maxRallyCount: matchMaxRally
              };
              statsRef.current = updatedStats;
              setStats(updatedStats);

              // Enforce exact 2-point difference rule immediately upon scoring
              syncDeficitSpecialState(newP1, newP2, currentStats.gameMode);

              clearPendingTimer();
              pendingTimerRef.current = window.setTimeout(() => {
                pendingTimerRef.current = null;
                serveRound(isP1Goal ? 2 : 1);
              }, 1100);
            }
          }
        }
      } else if (currState !== 'PAUSED') {
        physics.updateVisualEffects(dt);
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    lastTimeRef.current = 0;
    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [clearPendingTimer, getPhysics, serveRound, setGameStateSynced, syncDeficitSpecialState]);

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      onPointerDown={() => {
        soundEngine.unlockAudio();
        if (gameStateRef.current !== 'LOBBY' && !showModalRef.current) {
          containerRef.current?.focus({ preventScroll: true });
        }
      }}
      className="relative w-screen h-screen bg-black overflow-hidden font-cyber-gothic neon-pong-root select-none touch-none outline-none"
    >
      {/* 1. Lobby View */}
      {gameState === 'LOBBY' && (
        <LobbyScreen
          userProfile={userProfile}
          settings={settings}
          onSettingsUpdate={setSettings}
          onStartGame={handleStartGame}
          onOpenShop={() => setShowShop(true)}
          onOpenHistory={() => setShowHistory(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {/* 2. In-Game View (Canvas + HUD) */}
      {gameState !== 'LOBBY' && (
        <>
          <NeonCanvas
            getPhysics={getPhysics}
            tableSkin={equippedTable}
            paddleSkin={equippedPaddle}
            trailSkin={equippedTrail}
            crtEnabled={settings.crtEnabled}
          />

          <GameHUD
            stats={stats}
            gameState={gameState}
            ballSpeed={ballSpeed}
            p1SpecialCharges={p1SpecialCharges}
            p2SpecialCharges={p2SpecialCharges}
            p1SpecialArmed={p1SpecialArmed}
            p2SpecialArmed={p2SpecialArmed}
            onTriggerP1Special={handleTriggerP1Special}
            onTriggerP2Special={handleTriggerP2Special}
            onPauseToggle={handlePauseToggle}
            onExitToLobby={handleExitToLobby}
          />
        </>
      )}

      {/* 3. Game Over Screen */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          stats={stats}
          onPlayAgain={() => handleStartGame(stats.gameMode)}
          onBackToLobby={handleExitToLobby}
        />
      )}

      {/* 4. Shop / Locker Room Modal */}
      {showShop && (
        <ShopModal
          userProfile={userProfile}
          onProfileUpdate={setUserProfile}
          onClose={() => setShowShop(false)}
        />
      )}

      {/* 5. Match History / Local Cache Modal */}
      {showHistory && (
        <MatchHistoryModal
          userProfile={userProfile}
          onClose={() => setShowHistory(false)}
        />
      )}

      {/* 6. Settings & Backup Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          userProfile={userProfile}
          onSettingsUpdate={setSettings}
          onProfileUpdate={setUserProfile}
          onProfileReset={setUserProfile}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};
