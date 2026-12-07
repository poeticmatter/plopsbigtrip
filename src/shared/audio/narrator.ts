import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';
import { chooseVoice, rankVoices, type NarratorVoice } from './voiceRanking';

/** Only a touch slower than normal: clear for young listeners without sounding stretched. */
const SPEECH_RATE = 0.92;
/** Raising the pitch makes synthetic voices sound more robotic, so it stays natural. */
const SPEECH_PITCH = 1;
const FALLBACK_LANGUAGE = 'en-US';
/** Browsers load their voice list in the background; don't wait for it forever. */
const VOICE_LIST_WAIT_MS = 2000;

function toNarratorVoice(voice: SpeechSynthesisVoice): NarratorVoice {
  return { id: voice.voiceURI, name: voice.name, lang: voice.lang };
}

function hasBrowserSpeech(): boolean {
  return 'speechSynthesis' in window;
}

function speakInBrowser(text: string, voiceId: string | null): void {
  if (!hasBrowserSpeech()) {
    console.warn('Narration unavailable: this browser has no speech synthesis.');
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const chosen = chooseVoice(voices.map(toNarratorVoice), voiceId);
  utterance.voice = voices.find((voice) => voice.voiceURI === chosen?.id) ?? null;
  utterance.lang = chosen?.lang ?? FALLBACK_LANGUAGE;
  utterance.rate = SPEECH_RATE;
  utterance.pitch = SPEECH_PITCH;
  window.speechSynthesis.speak(utterance);
}

let nativeVoices: Promise<SpeechSynthesisVoice[]> | null = null;

function loadNativeVoices(): Promise<SpeechSynthesisVoice[]> {
  nativeVoices ??= TextToSpeech.getSupportedVoices().then((result) => result.voices);
  return nativeVoices;
}

async function speakNatively(text: string, voiceId: string | null): Promise<void> {
  const voices = await loadNativeVoices();
  const chosen = chooseVoice(voices.map(toNarratorVoice), voiceId);
  // The plugin picks a voice by its position in the list it returned.
  const voiceIndex = voices.findIndex((voice) => voice.voiceURI === chosen?.id);
  await TextToSpeech.stop();
  await TextToSpeech.speak({
    text,
    lang: chosen?.lang ?? FALLBACK_LANGUAGE,
    voice: voiceIndex >= 0 ? voiceIndex : undefined,
    rate: SPEECH_RATE,
    pitch: SPEECH_PITCH,
    volume: 1,
  });
}

/**
 * Speaks a line, interrupting any line still playing so narration never piles up.
 * `voiceId` is the grown-up's chosen voice; null picks the best-sounding English voice on the device.
 */
export function speak(text: string, voiceId: string | null): void {
  if (!Capacitor.isNativePlatform()) {
    speakInBrowser(text, voiceId);
    return;
  }
  speakNatively(text, voiceId).catch((error: unknown) => {
    console.warn(`Narration failed for line "${text}".`, error);
  });
}

export function stopSpeaking(): void {
  if (Capacitor.isNativePlatform()) {
    TextToSpeech.stop().catch((error: unknown) => console.warn('Could not stop narration.', error));
    return;
  }
  if (hasBrowserSpeech()) window.speechSynthesis.cancel();
}

function waitForBrowserVoices(): Promise<SpeechSynthesisVoice[]> {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) return Promise.resolve(voices);
  return new Promise((resolve) => {
    const finish = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener('voiceschanged', finish);
    window.setTimeout(finish, VOICE_LIST_WAIT_MS);
  });
}

/** English voices on this device, best-sounding first, for the grown-ups' voice picker. */
export async function listVoices(): Promise<NarratorVoice[]> {
  if (Capacitor.isNativePlatform()) return rankVoices((await loadNativeVoices()).map(toNarratorVoice));
  if (!hasBrowserSpeech()) return [];
  return rankVoices((await waitForBrowserVoices()).map(toNarratorVoice));
}
