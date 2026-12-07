import { useState } from 'react';
import { useAppState } from '../../app/AppState';
import { At, TapTarget } from '../../shared/ui/svgHelpers';
import { useLater } from '../../shared/useLater';
import { Critter, CRITTER_KINDS, type CritterKind } from './critters';
import { canReveal, dealPairs, isCleared, isMatchUp, isPairUp, revealCard, settlePair } from './memoryMatch';
import { Ripple } from './RiverArt';

const COLUMNS = [480, 760, 1040, 1320];
const ROWS = [670, 800];
const SPOTS = ROWS.flatMap((y) => COLUMNS.map((x) => ({ x, y })));
/** Long enough to see both animals before a non-matching pair dives back under. */
const MISMATCH_SHOW_MS = 1500;
const MATCH_SHOW_MS = 600;

interface RiverMemoryProps {
  isActive: boolean;
  onMatch: (kind: CritterKind) => void;
  onCleared: () => void;
}

/** A pairs game: tap two ripples to see who is underneath, and find the animals that match. */
export function RiverMemory({ isActive, onMatch, onCleared }: RiverMemoryProps) {
  const { playEffect } = useAppState();
  const later = useLater();
  const [game, setGame] = useState(() => dealPairs(CRITTER_KINDS, Math.random));

  const reveal = (index: number) => {
    if (!canReveal(game, index)) return;
    playEffect('pop');
    const revealed = revealCard(game, index);
    setGame(revealed);
    if (!isPairUp(revealed)) return;

    const isMatch = isMatchUp(revealed);
    later(
      () => {
        const settled = settlePair(revealed);
        setGame(settled);
        if (!isMatch) return;
        playEffect('chime');
        onMatch(revealed.cards[revealed.faceUp[0]].kind);
        if (isCleared(settled)) onCleared();
      },
      isMatch ? MATCH_SHOW_MS : MISMATCH_SHOW_MS,
    );
  };

  return (
    <g>
      {game.cards.map((card, index) => {
        const spot = SPOTS[index];
        const isShowing = card.isMatched || game.faceUp.includes(index);
        return (
          <At key={index} x={spot.x} y={spot.y}>
            {isShowing ? (
              <g className="pop-in no-touch">
                <g className={card.isMatched ? 'bob' : undefined} style={{ animationDelay: `${index * 0.3}s` }}>
                  <Critter kind={card.kind} />
                </g>
              </g>
            ) : (
              <TapTarget onTap={() => reveal(index)} isActive={isActive && !isPairUp(game)}>
                <ellipse rx={110} ry={56} fill="transparent" />
                <Ripple />
              </TapTarget>
            )}
          </At>
        );
      })}
    </g>
  );
}
