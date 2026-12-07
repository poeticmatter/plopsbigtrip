import { useEffect, type ReactNode } from 'react';
import { useAppState } from '../../app/AppState';
import { speak, stopSpeaking } from '../audio/narrator';
import { formatLine } from '../text/formatLine';
import { SCENE_HEIGHT, SCENE_WIDTH } from '../theme';
import { HomeIcon, SpeakerIcon } from './Icons';

interface SceneFrameProps {
  /** Narration and caption for the current moment; tokens like {poop} are filled in here. */
  line: string;
  background: string;
  onHome: () => void;
  /** SVG content drawn on the 1600 x 1000 scene canvas. */
  children: ReactNode;
  /** HTML drawn above the scene, such as the finish screen. */
  overlay?: ReactNode;
}

export function SceneFrame({ line, background, onHome, children, overlay }: SceneFrameProps) {
  const { settings, playEffect } = useAppState();
  const caption = formatLine(line, settings);

  useEffect(() => {
    if (settings.isNarrationOn) speak(caption, settings.voiceId);
  }, [caption, settings.isNarrationOn, settings.voiceId]);

  useEffect(() => stopSpeaking, []);

  const goHome = () => {
    playEffect('tap');
    onHome();
  };

  return (
    <div className="scene has-caption-bar" style={{ background }}>
      {/* The caption sits in its own strip so it never covers the game, even on short screens. */}
      <div className="caption-bar">
        <button className="round-button bar-button" onClick={goHome} aria-label="Go home">
          <HomeIcon />
        </button>
        <div className="caption" aria-live="polite">
          {caption}
        </div>
        <button
          className="round-button bar-button"
          onClick={() => speak(caption, settings.voiceId)}
          aria-label="Hear it again"
        >
          <SpeakerIcon />
        </button>
      </div>
      <div className="scene-stage">
        <svg className="scene-art" viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} preserveAspectRatio="xMidYMid meet">
          {children}
        </svg>
      </div>
      {overlay}
    </div>
  );
}
