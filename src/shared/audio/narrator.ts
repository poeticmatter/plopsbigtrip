import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';

/** A little slower than normal speech, which helps young listeners process each sentence. */
const SPEECH_RATE = 0.85;
const SPEECH_PITCH = 1.1;
const LANGUAGE = 'en-US';

function speakInBrowser(text: string): void {
  if (!('speechSynthesis' in window)) {
    console.warn('Narration unavailable: this browser has no speech synthesis.');
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = SPEECH_RATE;
  utterance.pitch = SPEECH_PITCH;
  utterance.lang = LANGUAGE;
  window.speechSynthesis.speak(utterance);
}

async function speakNatively(text: string): Promise<void> {
  await TextToSpeech.stop();
  await TextToSpeech.speak({ text, lang: LANGUAGE, rate: SPEECH_RATE, pitch: SPEECH_PITCH, volume: 1 });
}

/** Speaks a line, interrupting any line still playing so narration never piles up. */
export function speak(text: string): void {
  if (!Capacitor.isNativePlatform()) {
    speakInBrowser(text);
    return;
  }
  speakNatively(text).catch((error: unknown) => {
    console.warn(`Narration failed for line "${text}".`, error);
  });
}

export function stopSpeaking(): void {
  if (Capacitor.isNativePlatform()) {
    TextToSpeech.stop().catch((error: unknown) => console.warn('Could not stop narration.', error));
    return;
  }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
