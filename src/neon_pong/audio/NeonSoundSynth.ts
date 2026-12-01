// Web Audio API Zero-Asset Procedural Synthesizer for Neon Pong

export class NeonSoundSynth {
  private ctx: AudioContext | null = null;
  private inGameBgmInterval: number | null = null;
  private lobbyBgmInterval: number | null = null;
  private inGameBgmStep = 0;
  private lobbyStep = 0;
  
  public sfxEnabled = true;
  public bgmEnabled = true;
  public sfxVolume = 0.9;
  public bgmVolume = 0.45;
  public isLobbyBgmPlaying = false;

  public initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public unlockAudio() {
    this.initContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setBgmEnabled(enabled: boolean) {
    this.bgmEnabled = enabled;
    if (!enabled) {
      this.stopAllBGM();
    }
  }

  public setBgmVolume(volume: number) {
    this.bgmVolume = Math.max(0, Math.min(1, volume));
    if (this.bgmVolume <= 0) {
      this.stopAllBGM();
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public setSfxVolume(volume: number) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  // ==========================================
  // 1. 탁구채 타격 사운드 (Crystal Clear Ping-Pong Paddle Hit)
  // ==========================================
  // 맑고 경쾌한 핑(High Ping) + 찰진 고무/나무 타격감(Wood Thump) 듀얼 레이어 합성
  playPaddleHit(pitchMultiplier = 1.0) {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    
    this.initContext();
    if (!this.ctx) return;

    const play = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const effectiveVol = Math.max(0.2, this.sfxVolume);

      // --- Layer 1: High Crystal Ping (맑고 선명한 탁구공 튕김음) ---
      const pingOsc = this.ctx.createOscillator();
      const pingGain = this.ctx.createGain();

      pingOsc.type = 'sine';
      // 900Hz ~ 1600Hz dynamic pitch
      const startFreq = Math.min(1700, 920 * Math.max(0.8, pitchMultiplier));
      pingOsc.frequency.setValueAtTime(startFreq, now);
      pingOsc.frequency.exponentialRampToValueAtTime(320, now + 0.12);

      pingGain.gain.setValueAtTime(0.85 * effectiveVol, now);
      pingGain.gain.exponentialRampToValueAtTime(0.005, now + 0.14);

      pingOsc.connect(pingGain);
      pingGain.connect(this.ctx.destination);

      pingOsc.start(now);
      pingOsc.stop(now + 0.15);

      // --- Layer 2: Rubber/Wood Impact Punch (탁구채 고무면에 맞는 찰진 타격 펀치) ---
      const thumpOsc = this.ctx.createOscillator();
      const thumpGain = this.ctx.createGain();

      thumpOsc.type = 'triangle';
      thumpOsc.frequency.setValueAtTime(320, now);
      thumpOsc.frequency.exponentialRampToValueAtTime(65, now + 0.08);

      thumpGain.gain.setValueAtTime(0.7 * effectiveVol, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.005, now + 0.09);

      thumpOsc.connect(thumpGain);
      thumpGain.connect(this.ctx.destination);

      thumpOsc.start(now);
      thumpOsc.stop(now + 0.10);

      // --- Layer 3: High speed supercharged pop sound ---
      if (pitchMultiplier > 1.3) {
        const snapOsc = this.ctx.createOscillator();
        const snapGain = this.ctx.createGain();
        snapOsc.type = 'square';
        snapOsc.frequency.setValueAtTime(1400 * pitchMultiplier, now);
        snapOsc.frequency.exponentialRampToValueAtTime(500, now + 0.05);

        snapGain.gain.setValueAtTime(0.25 * effectiveVol, now);
        snapGain.gain.exponentialRampToValueAtTime(0.005, now + 0.05);

        snapOsc.connect(snapGain);
        snapGain.connect(this.ctx.destination);

        snapOsc.start(now);
        snapOsc.stop(now + 0.06);
      }
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(play).catch(() => {});
    } else {
      play();
    }
  }

  // 2. Wall Hit Sound (벽면 충돌음)
  playWallHit() {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    this.initContext();
    if (!this.ctx) return;

    const play = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.08);

      gain.gain.setValueAtTime(0.55 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(play).catch(() => {});
    } else {
      play();
    }
  }

  // 3. Goal / Point Scored Explosion (득점 폭발음)
  playScoreExplosion() {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    this.initContext();
    if (!this.ctx) return;

    const play = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.45);

      gain.gain.setValueAtTime(0.85 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.45);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.45);
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(play).catch(() => {});
    } else {
      play();
    }
  }

  // 4. Button Click / UI Beep
  playButtonClick() {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    this.initContext();
    if (!this.ctx) return;

    const play = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(950, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);

      gain.gain.setValueAtTime(0.35 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(play).catch(() => {});
    } else {
      play();
    }
  }

  // 5. Win Fanfare
  playWinFanfare() {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    this.unlockAudio();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        try {
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.6 * this.sfxVolume, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.28);
        } catch {
          // silent
        }
      }, idx * 115);
    });
  }

  // 6. Lose Sound
  playLoseSound() {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    this.unlockAudio();
    const notes = [440, 415.3, 392, 349.2];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        try {
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.5 * this.sfxVolume, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        } catch {
          // silent
        }
      }, idx * 135);
    });
  }

  // 6.1 Special Attack Charged Sound (2배 점수차 특수 공격 충전음)
  playSpecialCharged() {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    this.unlockAudio();
    if (!this.ctx) return;

    const play = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Layer 1: Futuristic rising power-up chirp
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(280, now);
      osc1.frequency.exponentialRampToValueAtTime(1400, now + 0.32);
      gain1.gain.setValueAtTime(0.45 * this.sfxVolume, now);
      gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.36);

      // Layer 2: Electric shimmering chime
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(560, now + 0.08);
      osc2.frequency.linearRampToValueAtTime(1680, now + 0.32);
      gain2.gain.setValueAtTime(0.35 * this.sfxVolume, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.36);
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(play).catch(() => {});
    } else {
      play();
    }
  }

  // 6.2 Hyper Special Smash Sound (초광속 하이퍼 스매시 타격음)
  playSpecialSmash() {
    if (!this.sfxEnabled || this.sfxVolume <= 0) return;
    this.unlockAudio();
    if (!this.ctx) return;

    const play = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Layer 1: Thunderous sub-bass boom
      const boomOsc = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boomOsc.type = 'triangle';
      boomOsc.frequency.setValueAtTime(180, now);
      boomOsc.frequency.exponentialRampToValueAtTime(32, now + 0.38);
      boomGain.gain.setValueAtTime(0.95 * this.sfxVolume, now);
      boomGain.gain.exponentialRampToValueAtTime(0.005, now + 0.40);
      boomOsc.connect(boomGain);
      boomGain.connect(this.ctx.destination);
      boomOsc.start(now);
      boomOsc.stop(now + 0.42);

      // Layer 2: Hyper laser beam zap
      const laserOsc = this.ctx.createOscillator();
      const laserGain = this.ctx.createGain();
      laserOsc.type = 'sawtooth';
      laserOsc.frequency.setValueAtTime(2800, now);
      laserOsc.frequency.exponentialRampToValueAtTime(200, now + 0.22);
      laserGain.gain.setValueAtTime(0.7 * this.sfxVolume, now);
      laserGain.gain.exponentialRampToValueAtTime(0.005, now + 0.24);
      laserOsc.connect(laserGain);
      laserGain.connect(this.ctx.destination);
      laserOsc.start(now);
      laserOsc.stop(now + 0.25);
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(play).catch(() => {});
    } else {
      play();
    }
  }

  // ==========================================
  // 7. LOBBY SYNTHWAVE BGM (Warm Neon Lounge)
  // ==========================================
  startLobbyBGM() {
    if (!this.bgmEnabled || this.bgmVolume <= 0) {
      this.stopLobbyBGM();
      return;
    }

    if (this.lobbyBgmInterval !== null) return;
    this.initContext();
    this.isLobbyBgmPlaying = true;

    const chordPads = [
      [146.83, 174.61, 220.00, 293.66],
      [116.54, 146.83, 174.61, 233.08],
      [130.81, 164.81, 196.00, 261.63],
      [110.00, 130.81, 164.81, 220.00]
    ];

    const melodyLines = [
      [587.33, 440.00, 523.25, 440.00, 659.25, 587.33, 523.25, 440.00, 587.33, 440.00, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25],
      [466.16, 349.23, 440.00, 349.23, 587.33, 466.16, 440.00, 349.23, 466.16, 349.23, 440.00, 587.33, 698.46, 587.33, 466.16, 440.00],
      [523.25, 392.00, 493.88, 392.00, 659.25, 523.25, 493.88, 392.00, 523.25, 392.00, 493.88, 659.25, 783.99, 659.25, 523.25, 493.88],
      [440.00, 329.63, 392.00, 329.63, 523.25, 440.00, 392.00, 329.63, 440.00, 329.63, 392.00, 523.25, 659.25, 523.25, 440.00, 392.00]
    ];

    const bassRoots = [73.42, 58.27, 65.41, 55.00];
    const stepDurationMs = 145;

    this.lobbyBgmInterval = window.setInterval(() => {
      if (!this.bgmEnabled || this.bgmVolume <= 0 || !this.ctx || !this.isLobbyBgmPlaying) {
        this.stopLobbyBGM();
        return;
      }

      try {
        const now = this.ctx.currentTime;
        const totalSteps = 64;
        const currentBar = Math.floor((this.lobbyStep % totalSteps) / 16);
        const stepInBar = this.lobbyStep % 16;
        this.lobbyStep++;

        if (stepInBar === 0) {
          const chord = chordPads[currentBar];
          chord.forEach((freq) => {
            if (!this.ctx) return;
            const padOsc = this.ctx.createOscillator();
            const padFilter = this.ctx.createBiquadFilter();
            const padGain = this.ctx.createGain();

            padOsc.type = 'sawtooth';
            padOsc.frequency.setValueAtTime(freq, now);

            padFilter.type = 'lowpass';
            padFilter.frequency.setValueAtTime(650, now);
            padFilter.frequency.exponentialRampToValueAtTime(450, now + 2.0);

            padGain.gain.setValueAtTime(0.001, now);
            padGain.gain.linearRampToValueAtTime(0.045 * this.bgmVolume, now + 0.35);
            padGain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);

            padOsc.connect(padFilter);
            padFilter.connect(padGain);
            padGain.connect(this.ctx.destination);

            padOsc.start(now);
            padOsc.stop(now + 2.2);
          });
        }

        const noteFreq = melodyLines[currentBar][stepInBar];
        if (noteFreq && this.ctx) {
          const arpOsc = this.ctx.createOscillator();
          const arpFilter = this.ctx.createBiquadFilter();
          const arpGain = this.ctx.createGain();

          arpOsc.type = 'triangle';
          arpOsc.frequency.setValueAtTime(noteFreq, now);

          arpFilter.type = 'lowpass';
          const filterFreq = 950 + Math.sin(now * 1.5) * 350;
          arpFilter.frequency.setValueAtTime(filterFreq, now);

          const noteVol = stepInBar % 4 === 0 ? 0.08 : 0.05;
          arpGain.gain.setValueAtTime(noteVol * this.bgmVolume, now);
          arpGain.gain.exponentialRampToValueAtTime(0.002, now + 0.16);

          arpOsc.connect(arpFilter);
          arpFilter.connect(arpGain);
          arpGain.connect(this.ctx.destination);

          arpOsc.start(now);
          arpOsc.stop(now + 0.17);
        }

        if (stepInBar % 4 === 0 && this.ctx) {
          const kickOsc = this.ctx.createOscillator();
          const kickGain = this.ctx.createGain();

          kickOsc.type = 'sine';
          kickOsc.frequency.setValueAtTime(120, now);
          kickOsc.frequency.exponentialRampToValueAtTime(32, now + 0.11);

          kickGain.gain.setValueAtTime(0.22 * this.bgmVolume, now);
          kickGain.gain.exponentialRampToValueAtTime(0.005, now + 0.11);

          kickOsc.connect(kickGain);
          kickGain.connect(this.ctx.destination);

          kickOsc.start(now);
          kickOsc.stop(now + 0.11);
        }

        if ((stepInBar === 4 || stepInBar === 12) && this.ctx) {
          const snareOsc = this.ctx.createOscillator();
          const snareGain = this.ctx.createGain();

          snareOsc.type = 'triangle';
          snareOsc.frequency.setValueAtTime(220, now);
          snareOsc.frequency.exponentialRampToValueAtTime(70, now + 0.09);

          snareGain.gain.setValueAtTime(0.09 * this.bgmVolume, now);
          snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

          snareOsc.connect(snareGain);
          snareGain.connect(this.ctx.destination);

          snareOsc.start(now);
          snareOsc.stop(now + 0.09);
        }

        if (stepInBar % 2 === 0 && this.ctx) {
          const baseRoot = bassRoots[currentBar];
          const bassFreq = (stepInBar === 2 || stepInBar === 10) ? baseRoot * 2 : baseRoot;

          const bassOsc = this.ctx.createOscillator();
          const bassFilter = this.ctx.createBiquadFilter();
          const bassGain = this.ctx.createGain();

          bassOsc.type = 'sawtooth';
          bassOsc.frequency.setValueAtTime(bassFreq, now);

          bassFilter.type = 'lowpass';
          bassFilter.frequency.setValueAtTime(320, now);

          bassGain.gain.setValueAtTime(0.12 * this.bgmVolume, now);
          bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.13);

          bassOsc.connect(bassFilter);
          bassFilter.connect(bassGain);
          bassGain.connect(this.ctx.destination);

          bassOsc.start(now);
          bassOsc.stop(now + 0.14);
        }

      } catch {
        // silent
      }
    }, stepDurationMs);
  }

  stopLobbyBGM() {
    if (this.lobbyBgmInterval !== null) {
      clearInterval(this.lobbyBgmInterval);
      this.lobbyBgmInterval = null;
    }
    this.isLobbyBgmPlaying = false;
  }

  // ==========================================
  // 8. IN-GAME FAST BATTLE BGM (Cyber Driving Beat)
  // ==========================================
  startRetroBGM() {
    if (!this.bgmEnabled || this.bgmVolume <= 0) {
      this.stopRetroBGM();
      return;
    }

    if (this.inGameBgmInterval !== null) return;
    this.initContext();

    const scale = [130.81, 155.56, 174.61, 196.00, 233.08, 261.63, 196.00, 155.56];
    
    this.inGameBgmInterval = window.setInterval(() => {
      if (!this.bgmEnabled || this.bgmVolume <= 0 || !this.ctx) {
        this.stopRetroBGM();
        return;
      }

      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        const note = scale[this.inGameBgmStep % scale.length];
        this.inGameBgmStep++;

        osc.frequency.setValueAtTime(note, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450 + Math.sin(now * 0.8) * 200, now);

        gain.gain.setValueAtTime(0.12 * this.bgmVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + 0.22);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.22);
      } catch {
        // silent
      }
    }, 240);
  }

  stopRetroBGM() {
    if (this.inGameBgmInterval !== null) {
      clearInterval(this.inGameBgmInterval);
      this.inGameBgmInterval = null;
    }
  }

  stopAllBGM() {
    this.stopLobbyBGM();
    this.stopRetroBGM();
  }
}

export const soundEngine = new NeonSoundSynth();
