import type { GameId } from '../../app/games';
import { SCENE_HEIGHT } from '../theme';
import { GameArt } from './GameArt';
import { AgainIcon, HomeIcon } from './Icons';
import { Sticker } from './Sticker';

interface FinishOverlayProps {
  gameId: GameId;
  onPlayAgain: () => void;
  onHome: () => void;
}

/** Calm reward screen: one sticker and two clear choices, no fanfare or flashing. */
export function FinishOverlay({ gameId, onPlayAgain, onHome }: FinishOverlayProps) {
  return (
    <div className="overlay">
      <svg viewBox="-130 -130 260 260" width={Math.min(320, SCENE_HEIGHT / 3)} className="pop-in" aria-hidden="true">
        <Sticker>
          <GameArt gameId={gameId} />
        </Sticker>
      </svg>
      <div className="overlay-actions">
        <button className="round-button" onClick={onPlayAgain} aria-label="Play again">
          <AgainIcon />
        </button>
        <button className="round-button" onClick={onHome} aria-label="Go home">
          <HomeIcon />
        </button>
      </div>
    </div>
  );
}
