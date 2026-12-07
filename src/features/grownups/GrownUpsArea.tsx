import { useAppState } from '../../app/AppState';
import type { FlushSoundLevel } from '../../app/settings';
import type { PoopWord } from '../../shared/text/formatLine';
import { GrownUpsGuide } from './GrownUpsGuide';
import { VoicePicker } from './VoicePicker';
import './grownups.css';

const FLUSH_LEVELS: readonly { value: FlushSoundLevel; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: 'soft', label: 'Soft' },
  { value: 'normal', label: 'Normal' },
];

const POOP_WORDS: readonly PoopWord[] = ['poop', 'poo'];

interface ChoiceRowProps<Value extends string> {
  options: readonly { value: Value; label: string }[];
  selected: Value;
  onSelect: (value: Value) => void;
}

function ChoiceRow<Value extends string>({ options, selected, onSelect }: ChoiceRowProps<Value>) {
  return (
    <div className="choice-row">
      {options.map((option) => (
        <button
          key={option.value}
          className={option.value === selected ? 'choice is-selected' : 'choice'}
          onClick={() => onSelect(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function GrownUpsArea({ onClose }: { onClose: () => void }) {
  const { settings, updateSettings, playFlush } = useAppState();

  return (
    <div className="grownups">
      <header className="grownups-header">
        <h1>For grown-ups</h1>
        <button className="close-button" onClick={onClose}>
          Back to the game
        </button>
      </header>

      <section className="grownups-card">
        <h2>Settings</h2>
        <label className="field">
          <span>Child’s name (used in praise)</span>
          <input
            type="text"
            value={settings.childName}
            maxLength={30}
            onChange={(event) => updateSettings({ childName: event.target.value })}
            placeholder="Optional"
          />
        </label>

        <div className="field">
          <span>Word your family uses</span>
          <ChoiceRow
            options={POOP_WORDS.map((word) => ({ value: word, label: word }))}
            selected={settings.poopWord}
            onSelect={(poopWord) => updateSettings({ poopWord })}
          />
        </div>

        <div className="field">
          <span>Spoken narration</span>
          <ChoiceRow
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ]}
            selected={settings.isNarrationOn ? 'on' : 'off'}
            onSelect={(value) => updateSettings({ isNarrationOn: value === 'on' })}
          />
        </div>

        <div className="field">
          <span>Narration voice</span>
          <VoicePicker />
        </div>

        <label className="field">
          <span>Sound effects volume</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={settings.effectsVolume}
            onChange={(event) => updateSettings({ effectsVolume: Number(event.target.value) })}
          />
        </label>

        <div className="field">
          <span>Flush sound</span>
          <ChoiceRow
            options={FLUSH_LEVELS}
            selected={settings.flushSound}
            onSelect={(flushSound) => updateSettings({ flushSound })}
          />
          <small>
            Start with Off or Soft. Move up a step only once your child is relaxed at the current level.{' '}
            <button className="link-button" onClick={playFlush}>
              Preview
            </button>
          </small>
        </div>
      </section>

      <GrownUpsGuide />
    </div>
  );
}
