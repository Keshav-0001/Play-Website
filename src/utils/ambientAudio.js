// Zero-dependency Web Audio API cozy ambient soundscape engine (5 curated tones)

export const AMBIENT_MODES = [
  { id: 'rain', label: 'Rain', icon: '🌧️', subtitle: 'Cozy monsoon shower' },
  { id: 'lofi', label: 'Lo-Fi', icon: '🎹', subtitle: 'Midnight chill chords' },
  { id: 'ocean', label: 'Ocean', icon: '🌊', subtitle: 'Rolling night waves' },
  { id: 'cosmic', label: 'Cosmic', icon: '🌌', subtitle: 'Space pad & star chimes' },
  { id: 'zen', label: 'Zen', icon: '🎐', subtitle: 'Kalimba sunset plucks' }
];

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.nodes = [];
    this.timers = [];
    this.mode = 'off'; // 'off' | 'rain' | 'lofi' | 'ocean' | 'cosmic' | 'zen'
  }

  stop() {
    this.timers.forEach((id) => {
      try {
        clearInterval(id);
        clearTimeout(id);
      } catch {}
    });
    this.timers = [];

    this.nodes.forEach((n) => {
      try {
        if (typeof n.stop === 'function') n.stop();
        if (typeof n.disconnect === 'function') n.disconnect();
      } catch {}
    });
    this.nodes = [];
    this.masterGain = null;
    this.mode = 'off';
  }

  _createNoiseBuffer(seconds = 2) {
    const bufferSize = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.5;
    }
    return buffer;
  }

  _playSoftNote(freq, startOffsetSec, durationSec, type = 'triangle', peakGain = 0.22, cutoff = 1100) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + startOffsetSec;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  }

  start(mode = 'rain') {
    if (typeof window === 'undefined') return;
    this.stop();
    if (mode === 'off') return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.075, this.ctx.currentTime);
    master.connect(this.ctx.destination);
    this.masterGain = master;
    this.nodes.push(master);

    if (mode === 'rain') {
      // 1. Cozy Monsoon Rain with gentle organic swell LFO
      const noise = this.ctx.createBufferSource();
      noise.buffer = this._createNoiseBuffer(3);
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, this.ctx.currentTime);

      const rainGain = this.ctx.createGain();
      rainGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.07, this.ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(rainGain.gain);

      noise.connect(filter);
      filter.connect(rainGain);
      rainGain.connect(master);

      noise.start();
      lfo.start();
      this.nodes.push(noise, filter, rainGain, lfo, lfoGain);
    } else if (mode === 'lofi') {
      // 2. Midnight Lo-Fi: Fmaj7 -> Em7 -> Dm7 -> Cmaj9 chord loop + whisper vinyl hiss
      const hiss = this.ctx.createBufferSource();
      hiss.buffer = this._createNoiseBuffer(2);
      hiss.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1900, this.ctx.currentTime);
      const hissGain = this.ctx.createGain();
      hissGain.gain.setValueAtTime(0.14, this.ctx.currentTime);
      hiss.connect(bp);
      bp.connect(hissGain);
      hissGain.connect(master);
      hiss.start();
      this.nodes.push(hiss, bp, hissGain);

      const chords = [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [146.83, 174.61, 220.0, 261.63], // Dm7
        [130.81, 196.0, 246.94, 293.66]  // Cmaj9
      ];
      let step = 0;
      const playNextChord = () => {
        if (this.mode !== 'lofi') return;
        const chord = chords[step % chords.length];
        chord.forEach((f, idx) => {
          this._playSoftNote(f, idx * 0.055, 2.35, 'triangle', 0.16, 820);
        });
        step += 1;
      };
      this.mode = mode;
      playNextChord();
      const iv = setInterval(playNextChord, 2500);
      this.timers.push(iv);
      return;
    } else if (mode === 'ocean') {
      // 3. Rolling Night Ocean Waves (slow rhythmic wave swell filter + gain LFO)
      const noise = this.ctx.createBufferSource();
      noise.buffer = this._createNoiseBuffer(4);
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, this.ctx.currentTime);

      const waveGain = this.ctx.createGain();
      waveGain.gain.setValueAtTime(0.55, this.ctx.currentTime);

      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.11, this.ctx.currentTime);

      const filterDepth = this.ctx.createGain();
      filterDepth.gain.setValueAtTime(340, this.ctx.currentTime);
      lfo.connect(filterDepth);
      filterDepth.connect(filter.frequency);

      const ampDepth = this.ctx.createGain();
      ampDepth.gain.setValueAtTime(0.38, this.ctx.currentTime);
      lfo.connect(ampDepth);
      ampDepth.connect(waveGain.gain);

      noise.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(master);

      noise.start();
      lfo.start();
      this.nodes.push(noise, filter, waveGain, lfo, filterDepth, ampDepth);
    } else if (mode === 'cosmic') {
      // 4. Cosmic Shimmer: warm Asus2 drone + twinkling high star chimes
      [110, 164.81, 246.94, 329.63].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        g.gain.setValueAtTime(0.14, this.ctx.currentTime);
        osc.connect(g);
        g.connect(master);
        osc.start();
        this.nodes.push(osc, g);
      });

      const stars = [659.25, 739.99, 880.0, 987.77, 1174.66];
      let idx = 0;
      const twinkle = () => {
        if (this.mode !== 'cosmic') return;
        const note = stars[(idx * 2 + Math.floor(Math.random() * 2)) % stars.length];
        this._playSoftNote(note, 0, 1.4, 'sine', 0.1, 2200);
        idx += 1;
      };
      this.mode = mode;
      twinkle();
      const iv = setInterval(twinkle, 1650);
      this.timers.push(iv);
      return;
    } else if (mode === 'zen') {
      // 5. Kalimba Sunset Plucks: gentle pentatonic arpeggio over soft C3 hum
      const drone = this.ctx.createOscillator();
      const droneGain = this.ctx.createGain();
      drone.type = 'sine';
      drone.frequency.setValueAtTime(130.81, this.ctx.currentTime);
      droneGain.gain.setValueAtTime(0.14, this.ctx.currentTime);
      drone.connect(droneGain);
      droneGain.connect(master);
      drone.start();
      this.nodes.push(drone, droneGain);

      const scale = [261.63, 329.63, 392.0, 493.88, 523.25, 587.33, 659.25, 493.88];
      let step = 0;
      const pluck = () => {
        if (this.mode !== 'zen') return;
        const f = scale[step % scale.length];
        this._playSoftNote(f, 0, 1.05, 'sine', 0.24, 1500);
        if (step % 4 === 0) {
          this._playSoftNote(f * 0.5, 0.02, 1.4, 'triangle', 0.12, 600);
        }
        step += 1;
      };
      this.mode = mode;
      pluck();
      const iv = setInterval(pluck, 520);
      this.timers.push(iv);
      return;
    }

    this.mode = mode;
  }
}

export const ambientAudio = new AmbientAudioEngine();
