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
    if (settings.isNarrationOn) speak(caption);
  }, [caption, settings.isNarrationOn]);

  useEffect(() => stopSpeaking, []);

  const goHome = () => {
    playEffect('tap');
    onHome();
  };

  return (
    <div className="scene" style={{ background }}>
      <svg className="scene-art" viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} preserveAspectRatio="xMidYMid meet">
        {children}
      </svg>
      <div className="caption" aria-live="polite">
        {caption}
      </div>
      <button className="round-button" style={{ left: 16 }} onClick={goHome} aria-label="Go home">
        <HomeIcon />
      </button>
      <button className="round-button" style={{ right: 16 }} onClick={() => speak(caption)} aria-label="Hear it again">
        <SpeakerIcon />
      </button>
      {overlay}
    </div>
  );
}
