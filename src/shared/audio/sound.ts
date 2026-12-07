/**
 * All sound effects are synthesised: soft, short, and with no sharp attacks,
 * because sudden loud noises are a common sensory trigger.
 */
export type SoundEffect =
  'tap' | 'pop' | 'plop' | 'chime' | 'chomp' | 'sparkle' | 'splash' | 'whoosh' | 'squish' | 'breeze';

let audioContext: AudioContext | null = null;

function getContext(): AudioContext {
  audioContext ??= new AudioContext();
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

interface ToneOptions {
  type: OscillatorType;
  startHz: number;
  endHz: number;
  durationS: number;
  volume: number;
  delayS?: number;
}

function playTone(context: AudioContext, options: ToneOptions): void {
  const start = context.currentTime + (options.delayS ?? 0);
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = options.type;
  oscillator.frequency.setValueAtTime(options.startHz, start);
  oscillator.frequency.exponentialRampToValueAtTime(options.endHz, start + options.durationS);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(options.volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + options.durationS);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + options.durationS + 0.05);
}

function playNoise(context: AudioContext, durationS: number, volume: number, filterHz: number): void {
  const sampleCount = Math.floor(context.sampleRate * durationS);
  const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < sampleCount; index++) samples[index] = Math.random() * 2 - 1;

  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  const start = context.currentTime;
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterHz, start);
  filter.frequency.exponentialRampToValueAtTime(filterHz / 4, start + durationS);
  // Slow swell in and long fade out: a gentle "whoosh", never a bang.
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + durationS * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationS);
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(start);
}

export function playSound(effect: SoundEffect, volume: number): void {
  if (volume <= 0) return;
  const context = getContext();
  const level = 0.25 * volume;
  switch (effect) {
    case 'tap':
      playTone(context, { type: 'sine', startHz: 660, endHz: 520, durationS: 0.12, volume: level * 0.6 });
      return;
    case 'pop':
      playTone(context, { type: 'sine', startHz: 500, endHz: 1100, durationS: 0.1, volume: level });
      return;
    case 'plop':
      playTone(context, { type: 'sine', startHz: 420, endHz: 140, durationS: 0.25, volume: level });
      return;
    case 'chime':
      playTone(context, { type: 'triangle', startHz: 784, endHz: 784, durationS: 0.5, volume: level });
      playTone(context, { type: 'triangle', startHz: 1046, endHz: 1046, durationS: 0.7, volume: level, delayS: 0.18 });
      return;
    case 'chomp':
      playTone(context, { type: 'triangle', startHz: 220, endHz: 160, durationS: 0.1, volume: level });
      playTone(context, { type: 'triangle', startHz: 240, endHz: 170, durationS: 0.1, volume: level, delayS: 0.14 });
      return;
    case 'sparkle':
      playTone(context, { type: 'sine', startHz: 1318, endHz: 1568, durationS: 0.25, volume: level * 0.7 });
      playTone(context, {
        type: 'sine',
        startHz: 1760,
        endHz: 2093,
        durationS: 0.3,
        volume: level * 0.5,
        delayS: 0.08,
      });
      return;
    case 'splash':
      playNoise(context, 0.5, level * 0.8, 2500);
      return;
    case 'squish':
      playTone(context, { type: 'sine', startHz: 180, endHz: 320, durationS: 0.18, volume: level });
      return;
    case 'whoosh':
      playNoise(context, 2.2, level * 1.6, 1800);
      return;
    case 'breeze':
      playNoise(context, 1.2, level * 0.6, 900);
      return;
  }
}
