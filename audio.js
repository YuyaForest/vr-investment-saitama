/**
 * VR INVESTMENT SAITAMA - 8-BIT PSG SOUND ENGINE (Web Audio API)
 * Emulates Game Boy PSG synthesizer (Square wave, Triangle wave, Noise)
 */

class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmLoop = null;
    this.currentBgm = null;
    this.pendingBgm = 'title';
    this.masterGain = null;
    this.unlocked = false;
    
    // AI Idol KANON - Fragile_Memory (Opening Theme)
    this.titleAudio = new Audio('design/Fragile_Memory.mp3');
    this.titleAudio.loop = true;
    this.titleAudio.volume = 0.4;
    this.titleAudio.preload = 'auto';

    // Auto-unlock audio on any first user gesture
    this.setupUnlockListeners();
  }

  setupUnlockListeners() {
    const unlockHandler = () => {
      this.unlock();
      ['click', 'keydown', 'touchstart', 'mousedown'].forEach(evt => {
        window.removeEventListener(evt, unlockHandler);
      });
    };
    ['click', 'keydown', 'touchstart', 'mousedown'].forEach(evt => {
      window.addEventListener(evt, unlockHandler, { once: true });
    });
  }

  unlock() {
    this.unlocked = true;
    this.init();
    if (this.enabled && this.pendingBgm) {
      this.playBgm(this.pendingBgm);
    }
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleAudio() {
    this.enabled = !this.enabled;
    this.unlock();
    if (!this.enabled) {
      if (this.titleAudio) {
        this.titleAudio.pause();
      }
      if (this.bgmLoop) {
        clearInterval(this.bgmLoop);
        this.bgmLoop = null;
      }
    } else {
      // Resume current or pending BGM
      const bgmToPlay = this.currentBgm || this.pendingBgm || (window.game?.state === 'TITLE' ? 'title' : 'explore');
      this.currentBgm = null; // force restart
      this.playBgm(bgmToPlay);
    }
    return this.enabled;
  }

  // --- Sound Effects (SE) ---

  playTone(freq, type = 'square', duration = 0.1, gainVal = 0.3) {
    if (!this.enabled) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  playCursor() {
    this.playTone(880, 'square', 0.05, 0.2);
  }

  playConfirm() {
    if (!this.enabled) return;
    this.init();
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 'square', 0.08, 0.25), idx * 60);
    });
  }

  playCancel() {
    if (!this.enabled) return;
    this.init();
    [440, 330].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 'square', 0.08, 0.2), idx * 70);
    });
  }

  playHit() {
    if (!this.enabled) return;
    this.init();
    this.playNoise(0.15, 0.4);
    this.playTone(110, 'sawtooth', 0.15, 0.3);
  }

  playMagic() {
    if (!this.enabled) return;
    this.init();
    const freqs = [330, 440, 554, 659, 880, 1108, 1318];
    freqs.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 'triangle', 0.06, 0.25), idx * 40);
    });
  }

  playChainsaw() {
    if (!this.enabled) return;
    this.init();
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        this.playNoise(0.08, 0.5);
        this.playTone(65 + Math.random() * 50, 'sawtooth', 0.08, 0.4);
      }, i * 60);
    }
  }

  playCash() {
    if (!this.enabled) return;
    this.init();
    [987.77, 1318.51, 1567.98, 2093.00].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 'square', 0.12, 0.3), idx * 80);
    });
  }

  playFanfare() {
    if (!this.enabled) return;
    this.init();
    const notes = [
      { f: 523.25, d: 0.15, t: 0 },
      { f: 523.25, d: 0.15, t: 150 },
      { f: 523.25, d: 0.15, t: 300 },
      { f: 523.25, d: 0.35, t: 450 },
      { f: 415.30, d: 0.35, t: 800 },
      { f: 466.16, d: 0.35, t: 1150 },
      { f: 523.25, d: 0.7,  t: 1500 }
    ];
    notes.forEach(n => {
      setTimeout(() => this.playTone(n.f, 'square', n.d, 0.35), n.t);
    });
  }

  playNoise(duration = 0.1, gainVal = 0.3) {
    if (!this.enabled || !this.ctx) return;
    try {
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

      whiteNoise.connect(gain);
      gain.connect(this.masterGain);
      whiteNoise.start();
    } catch (e) {
      console.warn("Noise error:", e);
    }
  }

  // --- BGM Engine (Programmable Loop Synthesizer) ---

  playBgm(bgmType) {
    this.pendingBgm = bgmType;
    if (!this.enabled) return;
    this.init();
    if (this.currentBgm === bgmType && bgmType !== 'title') return;
    this.stopBgm();
    this.currentBgm = bgmType;

    // Title Theme: AI Idol KANON - Fragile_Memory
    if (bgmType === 'title') {
      if (this.titleAudio) {
        this.titleAudio.play().then(() => {
          this.pendingBgm = null;
        }).catch(e => {
          console.log("Title audio waiting for user interaction:", e);
        });
      }
      return;
    }

    // In-game 8-Bit PSG Synthesizer BGM
    const bgmScores = {
      explore: {
        tempo: 120,
        melody: [
          220, 246.94, 261.63, 293.66, 261.63, 246.94, 220, 196,
          220, 261.63, 329.63, 293.66, 261.63, 246.94, 220, 220
        ],
        bass: [110, 110, 130.81, 130.81, 110, 110, 98, 98]
      },
      battle: {
        tempo: 160,
        melody: [
          220, 220, 293.66, 220, 329.63, 220, 349.23, 329.63,
          220, 220, 293.66, 220, 440, 392, 349.23, 329.63
        ],
        bass: [110, 110, 110, 110, 130.81, 130.81, 146.83, 164.81]
      },
      boss: {
        tempo: 175,
        melody: [
          146.83, 174.61, 220.00, 293.66, 277.18, 220.00, 174.61, 164.81,
          146.83, 174.61, 220.00, 329.63, 293.66, 246.94, 220.00, 196.00
        ],
        bass: [73.42, 73.42, 87.31, 87.31, 73.42, 73.42, 98.00, 110.00]
      }
    };

    const score = bgmScores[bgmType] || bgmScores.explore;
    const beatTime = 60 / score.tempo;
    let step = 0;

    this.bgmLoop = setInterval(() => {
      if (!this.enabled || !this.ctx) return;
      const melodyFreq = score.melody[step % score.melody.length];
      const bassFreq = score.bass[Math.floor(step / 2) % score.bass.length];

      this.playTone(melodyFreq, 'square', beatTime * 0.8, 0.15);
      this.playTone(bassFreq, 'triangle', beatTime * 0.9, 0.2);

      if (step % 2 === 0 && (bgmType === 'battle' || bgmType === 'boss')) {
        this.playNoise(0.04, 0.1);
      }

      step++;
    }, beatTime * 500);
  }

  stopBgm() {
    if (this.titleAudio) {
      this.titleAudio.pause();
    }
    if (this.bgmLoop) {
      clearInterval(this.bgmLoop);
      this.bgmLoop = null;
    }
    this.currentBgm = null;
  }
}

window.retroAudio = new RetroAudioEngine();
