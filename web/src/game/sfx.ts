export type AnimalSound = 'bark' | 'growl' | 'howl' | 'hiss' | 'honk' | 'spit' | 'snap' | 'chatter' | 'buzz';

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!ctx) ctx = new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseBuffer(context: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === context.sampleRate) return noise;
  const len = Math.floor(context.sampleRate * 0.45);
  const buf = context.createBuffer(1, len, context.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  noise = buf;
  return buf;
}

function burst(
  context: AudioContext,
  when: number,
  dur: number,
  freq: number,
  type: BiquadFilterType,
  peak: number,
): void {
  const src = context.createBufferSource();
  src.buffer = noiseBuffer(context);
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(freq, when);
  filter.Q.value = 0.8;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(context.destination);
  src.start(when);
  src.stop(when + dur + 0.02);
}

function tone(
  context: AudioContext,
  when: number,
  dur: number,
  from: number,
  to: number,
  shape: OscillatorType,
  peak: number,
): void {
  const osc = context.createOscillator();
  osc.type = shape;
  osc.frequency.setValueAtTime(from, when);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), when + dur);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

/** Short synthesized animal noises. `when` is seconds from now. */
export function playAnimalSound(kind: AnimalSound, when = 0): void {
  const context = audio();
  if (!context) return;
  const t = context.currentTime + Math.max(0, when);
  switch (kind) {
    case 'bark':
      burst(context, t, 0.09, 720, 'bandpass', 0.07);
      tone(context, t, 0.12, 420, 180, 'sawtooth', 0.035);
      burst(context, t + 0.12, 0.1, 540, 'bandpass', 0.06);
      tone(context, t + 0.12, 0.12, 340, 150, 'sawtooth', 0.028);
      break;
    case 'growl':
      burst(context, t, 0.16, 280, 'lowpass', 0.07);
      tone(context, t, 0.2, 160, 90, 'sawtooth', 0.04);
      burst(context, t + 0.08, 0.08, 420, 'bandpass', 0.04);
      break;
    case 'howl':
      tone(context, t, 0.72, 300, 560, 'sine', 0.05);
      tone(context, t + 0.04, 0.7, 450, 820, 'sine', 0.02);
      break;
    case 'hiss':
      burst(context, t, 0.28, 2200, 'highpass', 0.045);
      break;
    case 'honk':
      tone(context, t, 0.11, 540, 360, 'square', 0.03);
      tone(context, t + 0.14, 0.13, 420, 280, 'square', 0.026);
      break;
    case 'spit':
      burst(context, t, 0.08, 380, 'lowpass', 0.06);
      burst(context, t + 0.1, 0.06, 260, 'lowpass', 0.05);
      tone(context, t + 0.16, 0.08, 220, 90, 'triangle', 0.04);
      break;
    case 'snap':
      burst(context, t, 0.05, 360, 'bandpass', 0.07);
      tone(context, t, 0.06, 240, 80, 'square', 0.02);
      break;
    case 'chatter':
      for (let i = 0; i < 6; i += 1) {
        tone(context, t + i * 0.045, 0.04, 1600 + (i % 2) * 500, 900, 'square', 0.018);
      }
      break;
    case 'buzz':
      tone(context, t, 0.28, 78, 64, 'sawtooth', 0.03);
      burst(context, t, 0.22, 900, 'highpass', 0.02);
      break;
    default:
      break;
  }
}
