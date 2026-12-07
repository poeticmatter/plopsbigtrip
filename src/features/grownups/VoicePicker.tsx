import { useEffect, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { listVoices, speak } from '../../shared/audio/narrator';
import type { NarratorVoice } from '../../shared/audio/voiceRanking';
import { formatLine } from '../../shared/text/formatLine';

const AUTOMATIC = 'automatic';
const SAMPLE_LINE = 'Hi {name}! I am Plop. Can you help me get to the river?';

/** Lets a grown-up try the device's voices and keep the one that sounds best to their child. */
export function VoicePicker() {
  const { settings, updateSettings } = useAppState();
  const [voices, setVoices] = useState<readonly NarratorVoice[] | null>(null);

  useEffect(() => {
    let isCurrent = true;
    listVoices()
      .then((found) => {
        if (isCurrent) setVoices(found);
      })
      .catch((error: unknown) => {
        console.warn('Could not list the device voices.', error);
        if (isCurrent) setVoices([]);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  const tryVoice = (voiceId: string | null) => speak(formatLine(SAMPLE_LINE, settings), voiceId);

  const chooseVoice = (value: string) => {
    const voiceId = value === AUTOMATIC ? null : value;
    updateSettings({ voiceId });
    tryVoice(voiceId);
  };

  if (voices === null) return <small>Looking for voices on this device…</small>;
  if (voices.length === 0) {
    return <small>This device has no English voice. Install one in the device’s text-to-speech settings.</small>;
  }

  return (
    <>
      <div className="voice-row">
        <select value={settings.voiceId ?? AUTOMATIC} onChange={(event) => chooseVoice(event.target.value)}>
          <option value={AUTOMATIC}>Automatic (best on this device)</option>
          {voices.map((voice) => (
            <option key={voice.id} value={voice.id}>
              {voice.name} ({voice.lang})
            </option>
          ))}
        </select>
        <button className="choice" onClick={() => tryVoice(settings.voiceId)}>
          Try it
        </button>
      </div>
      <small>
        Voices differ a lot between devices. Try a few and keep the one your child likes. More natural voices can often
        be downloaded in the device’s text-to-speech settings.
      </small>
    </>
  );
}
