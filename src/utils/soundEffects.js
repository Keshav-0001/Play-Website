// Clean, zero-dependency sound effects using the Web Audio API
class SoundFX {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Friendly three-tone chime when a match is found
  playMatchChime() {
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 major triad
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = this.ctx.currentTime + idx * 0.12;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.35);
      });
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // Soft subtle pop for incoming messages
  playMessagePop() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = this.ctx.currentTime;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, startTime);
      osc.frequency.exponentialRampToValueAtTime(140, startTime + 0.08);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.08);
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // Playful tap for dice roll / icebreaker
  playDiceRoll() {
    try {
      this.init();
      if (!this.ctx) return;
      [0, 0.06, 0.12].forEach((delay) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = this.ctx.currentTime + delay;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(450 + Math.random() * 150, startTime);

        gain.gain.setValueAtTime(0.12, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.05);
      });
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // KBC-style dramatic lock-in & game start fanfare when partner accepts a game invite
  playGameAcceptedFanfare() {
    try {
      this.init();
      if (!this.ctx) return;
      const seq = [
        { freq: 293.66, delay: 0.0, dur: 0.14, type: 'triangle', vol: 0.18 },   // D4
        { freq: 369.99, delay: 0.11, dur: 0.14, type: 'triangle', vol: 0.18 },  // F#4
        { freq: 440.0, delay: 0.22, dur: 0.16, type: 'triangle', vol: 0.2 },    // A4
        { freq: 587.33, delay: 0.34, dur: 0.55, type: 'sine', vol: 0.24 },      // D5 (root sting)
        { freq: 880.0, delay: 0.34, dur: 0.55, type: 'triangle', vol: 0.1 }     // A5 harmonic
      ];
      seq.forEach((n) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = this.ctx.currentTime + n.delay;

        osc.type = n.type;
        osc.frequency.setValueAtTime(n.freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(n.vol, startTime + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + n.dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + n.dur);
      });
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // Distinct friendly ringtone when someone sends a game invite or direct ping
  playGameInviteTone() {
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [
        { freq: 659.25, delay: 0.0, dur: 0.14 },  // E5
        { freq: 880.0, delay: 0.13, dur: 0.22 }   // A5
      ];
      notes.forEach((n) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = this.ctx.currentTime + n.delay;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + n.dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + n.dur);
      });
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // Celebratory victory fanfare when winning a game or round
  playGameWin() {
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [
        { freq: 523.25, delay: 0.0, dur: 0.12 },  // C5
        { freq: 659.25, delay: 0.09, dur: 0.12 }, // E5
        { freq: 783.99, delay: 0.18, dur: 0.14 }, // G5
        { freq: 1046.5, delay: 0.27, dur: 0.4 }   // C6
      ];
      notes.forEach((n) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = this.ctx.currentTime + n.delay;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.freq, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + n.dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + n.dur);
      });
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // Gentle descending tone when losing a game or round
  playGameLose() {
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [
        { freq: 392.0, delay: 0.0, dur: 0.18 },  // G4
        { freq: 311.13, delay: 0.16, dur: 0.34 } // Eb4
      ];
      notes.forEach((n) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = this.ctx.currentTime + n.delay;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.16, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + n.dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + n.dur);
      });
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // Crisp gentle buzzer on a wrong guess
  playWrongGuess() {
    try {
      this.init();
      if (!this.ctx) return;
      [0, 0.11].forEach((delay, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = this.ctx.currentTime + delay;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 210 : 155, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.18, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.1);
      });
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }
}

export const sounds = new SoundFX();
