import { LocationId } from './types';

/**
 * Procedural Web Audio synthesizer for psychological thriller soundscape.
 * Uses restraint and intentional silence instead of constant horror drones.
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private tensionGain: GainNode | null = null;
  private ambientOscA: OscillatorNode | null = null;
  private ambientOscB: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private tensionOsc: OscillatorNode | null = null;
  private initialized = false;
  private muted = false;
  private masterVolume = 0.7;
  private currentLocation: LocationId = 'apartment';
  private stepToggle = false;

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      this.masterGain.connect(this.ctx.destination);

      // Ambient bed (soft filtered room tone + city hum)
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.0;
      this.ambientGain.connect(this.masterGain);

      const bufferSize = this.ctx.sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.2;
      }

      this.noiseSource = this.ctx.createBufferSource();
      this.noiseSource.buffer = noiseBuffer;
      this.noiseSource.loop = true;

      this.noiseFilter = this.ctx.createBiquadFilter();
      this.noiseFilter.type = 'lowpass';
      this.noiseFilter.frequency.value = 240;

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.value = 0.06;

      this.noiseSource.connect(this.noiseFilter);
      this.noiseFilter.connect(noiseGain);
      noiseGain.connect(this.ambientGain);
      this.noiseSource.start();

      // Subtle low electrical/HVAC hum oscillators
      this.ambientOscA = this.ctx.createOscillator();
      this.ambientOscA.type = 'sine';
      this.ambientOscA.frequency.value = 54;
      const humGainA = this.ctx.createGain();
      humGainA.gain.value = 0.022;
      this.ambientOscA.connect(humGainA);
      humGainA.connect(this.ambientGain);
      this.ambientOscA.start();

      this.ambientOscB = this.ctx.createOscillator();
      this.ambientOscB.type = 'triangle';
      this.ambientOscB.frequency.value = 108;
      const humGainB = this.ctx.createGain();
      humGainB.gain.value = 0.008;
      this.ambientOscB.connect(humGainB);
      humGainB.connect(this.ambientGain);
      this.ambientOscB.start();

      // Restrained tension tone (silent until moments of dread)
      this.tensionGain = this.ctx.createGain();
      this.tensionGain.gain.value = 0.0;
      const tensionFilter = this.ctx.createBiquadFilter();
      tensionFilter.type = 'lowpass';
      tensionFilter.frequency.value = 280;
      this.tensionOsc = this.ctx.createOscillator();
      this.tensionOsc.type = 'sawtooth';
      this.tensionOsc.frequency.value = 46.25; // Low F#
      this.tensionOsc.connect(tensionFilter);
      tensionFilter.connect(this.tensionGain);
      this.tensionGain.connect(this.masterGain);
      this.tensionOsc.start();

      this.initialized = true;
      this.setLocationAmbience(this.currentLocation);
    } catch {
      // AudioContext unavailable
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.08);
    }
  }

  public setVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.08);
    }
  }

  public setLocationAmbience(location: LocationId, tensionLevel = 0): void {
    this.currentLocation = location;
    if (!this.ctx || !this.ambientGain || !this.noiseFilter || !this.ambientOscA || !this.ambientOscB) return;

    const now = this.ctx.currentTime;
    if (location === 'apartment') {
      // Quiet evening city hum outside window
      this.noiseFilter.frequency.setTargetAtTime(190, now, 0.6);
      this.ambientOscA.frequency.setTargetAtTime(52, now, 0.6);
      this.ambientOscB.frequency.setTargetAtTime(104, now, 0.6);
      this.ambientGain.gain.setTargetAtTime(0.42, now, 0.8);
    } else if (location === 'office') {
      // Crisp neutral HVAC air handling
      this.noiseFilter.frequency.setTargetAtTime(420, now, 0.6);
      this.ambientOscA.frequency.setTargetAtTime(60, now, 0.6);
      this.ambientOscB.frequency.setTargetAtTime(120, now, 0.6);
      this.ambientGain.gain.setTargetAtTime(0.55, now, 0.8);
    } else {
      // Security room server hum & dark quiet
      this.noiseFilter.frequency.setTargetAtTime(320, now, 0.6);
      this.ambientOscA.frequency.setTargetAtTime(49, now, 0.6);
      this.ambientOscB.frequency.setTargetAtTime(98.5, now, 0.6);
      this.ambientGain.gain.setTargetAtTime(0.68, now, 0.8);
    }
    this.setTension(tensionLevel);
  }

  public setTension(level: number): void {
    if (!this.ctx || !this.tensionGain) return;
    const clamped = Math.max(0, Math.min(1, level));
    this.tensionGain.gain.setTargetAtTime(clamped * 0.055, this.ctx.currentTime, 1.2);
  }

  public playFootstep(location: LocationId, sprinting: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.stepToggle = !this.stepToggle;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    if (location === 'apartment') {
      // Warm hollow oak floorboard thud
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.stepToggle ? 98 : 88, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.075);
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      gain.gain.setValueAtTime(sprinting ? 0.085 : 0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    } else if (location === 'office') {
      // Dampened commercial carpet + light leather sole
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.stepToggle ? 128 : 114, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.055);
      filter.type = 'bandpass';
      filter.frequency.value = 280;
      gain.gain.setValueAtTime(sprinting ? 0.06 : 0.036, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    } else {
      // Crisp hard concrete/tile step
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.stepToggle ? 165 : 148, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.06);
      filter.type = 'highpass';
      filter.frequency.value = 180;
      gain.gain.setValueAtTime(sprinting ? 0.09 : 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    }

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playEmailChime(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 440.0]; // Subtle D5 -> A4 corporate ping
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.001, now + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.12 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.5);
    });
  }

  public playEvidenceLogged(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = [293.66, 349.23, 440.0]; // Quiet minor triad D4-F4-A4
    freqs.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.001, now + i * 0.075);
      gain.gain.linearRampToValueAtTime(0.065, now + i * 0.075 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.6);
    });
  }

  public playConnectionReveal(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(73.42, now + 1.4);
    osc2.frequency.setValueAtTime(220, now);
    osc2.frequency.exponentialRampToValueAtTime(155.56, now + 1.4);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.9);
    osc2.stop(now + 1.9);
  }

  public playUiClick(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.03);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playElevatorChime(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  public playPhoneRing(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.28, 0.56].forEach((offset) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqForRing(offset), now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.07, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.26);
    });
  }

  public playEndingSting(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const chord = [65.41, 69.3, 130.81]; // Deep subtle dissonance (C2, C#2, C3)
    chord.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(90, now + 3.6);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.09 : 0.055, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 4.0);
    });
  }

  public playCctvSwitch(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.045);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }
}

function freqForRing(offset: number): number {
  if (offset === 0) return 523.25;
  if (offset < 0.4) return 659.25;
  return 587.33;
}

export const audioManager = new AudioManager();
