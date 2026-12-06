import type { Sfx } from '../core/ports';

type AudioContextCtor = typeof AudioContext;

/** WebAudio synth SFX. Nothing plays until unlock() is called from a gesture. */
export class WebAudioSfx implements Sfx {
  private actx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  unlock(): void {
    if (this.actx) {
      if (this.actx.state === 'suspended') void this.actx.resume();
      return;
    }
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
    if (!Ctor) return;
    this.actx = new Ctor();
    this.master = this.actx.createGain();
    this.master.gain.value = 0.55;
    this.master.connect(this.actx.destination);
  }

  hop(): void {
    this.tone(320, 0.09, 'triangle', 0.09, 540);
  }

  land(): void {
    this.tone(150, 0.06, 'sine', 0.05, 90);
  }

  coin(): void {
    this.tone(980, 0.09, 'sine', 0.1);
    this.tone(1460, 0.14, 'sine', 0.09, null, 0.07);
  }

  bump(): void {
    this.tone(120, 0.1, 'square', 0.06, 70);
  }

  crash(): void {
    this.noiseBurst(0.34, 0.3, 2400, 200);
    this.tone(130, 0.32, 'sawtooth', 0.16, 40);
  }

  splash(): void {
    this.noiseBurst(0.42, 0.26, 1800, 240);
    this.tone(240, 0.3, 'sine', 0.08, 70);
  }

  horn(): void {
    this.tone(196, 0.42, 'sawtooth', 0.09);
    this.tone(247, 0.42, 'sawtooth', 0.075);
    this.tone(294, 0.34, 'sawtooth', 0.05, null, 0.05);
  }

  select(): void {
    this.tone(520, 0.07, 'triangle', 0.06, 720);
  }

  over(): void {
    this.tone(420, 0.18, 'triangle', 0.1, 300);
    this.tone(300, 0.22, 'triangle', 0.1, 200, 0.14);
    this.tone(200, 0.35, 'triangle', 0.1, 110, 0.3);
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'sine',
    gain = 0.12,
    slideTo: number | null = null,
    delay = 0,
  ): void {
    if (!this.actx || !this.master) return;
    const t0 = this.actx.currentTime + delay;
    const osc = this.actx.createOscillator();
    const amp = this.actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  private noiseBurst(dur: number, gain: number, from: number, to: number, delay = 0): void {
    if (!this.actx || !this.master) return;
    const t0 = this.actx.currentTime + delay;
    const src = this.actx.createBufferSource();
    src.buffer = this.getNoise();
    const filter = this.actx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(from, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, to), t0 + dur);
    const amp = this.actx.createGain();
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  private getNoise(): AudioBuffer {
    const actx = this.actx!;
    if (!this.noiseBuf) {
      this.noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    return this.noiseBuf;
  }
}
