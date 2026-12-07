import { useEffect, useRef } from 'react';
import { useAppState } from '../../app/AppState';
import { GAME_IDS, GAME_TITLES, type GameId } from '../../app/games';
import { speak } from '../../shared/audio/narrator';
import { Plop } from '../../shared/characters/Plop';
import { formatLine } from '../../shared/text/formatLine';
import { colors, SCENE_HEIGHT, SCENE_WIDTH } from '../../shared/theme';
import { GameArt } from '../../shared/ui/GameArt';
import { At } from '../../shared/ui/svgHelpers';
import { HoldToOpenButton } from './HoldToOpenButton';
import { StarIcon } from './StarIcon';

const WELCOME_LINE = "Hi {name}! I'm Plop. Where shall we go?";
const PLOP_LINE = 'Tap a picture to start. You can go in any order!';

/** Stops follow the real order of Plop's trip, left to right. */
const STOPS: Record<GameId, { x: number; y: number }> = {
  tummy: { x: 220, y: 600 },
  toilet: { x: 510, y: 410 },
  pipes: { x: 800, y: 620 },
  plant: { x: 1090, y: 410 },
  river: { x: 1380, y: 620 },
};

const TRAIL_PATH = 'M 220 600 C 340 600 380 410 510 410 S 680 620 800 620 S 970 410 1090 410 S 1260 620 1380 620';

interface JourneyMapProps {
  onOpenGame: (gameId: GameId) => void;
  onOpenStickers: () => void;
  onOpenGrownUps: () => void;
}

function Stop({
  gameId,
  number,
  hasSticker,
  onOpen,
}: {
  gameId: GameId;
  number: number;
  hasSticker: boolean;
  onOpen: () => void;
}) {
  const { x, y } = STOPS[gameId];
  return (
    <At x={x} y={y}>
      <g className="tap-target breathe" onPointerDown={onOpen} style={{ animationDelay: `${number * 0.3}s` }}>
        <circle r={125} fill={colors.white} stroke={colors.ink} strokeWidth={7} />
        <GameArt gameId={gameId} />
      </g>
      <circle cx={-92} cy={-92} r={34} fill={colors.yellow} stroke={colors.ink} strokeWidth={5} />
      <text x={-92} y={-80} textAnchor="middle" fontSize={38} fontWeight={800} fill={colors.ink}>
        {number}
      </text>
      {hasSticker && (
        <g transform="translate(92 -92) scale(0.7)">
          <path
            d="M 0 -46 L 13 -15 L 46 -13 L 21 9 L 28 42 L 0 25 L -28 42 L -21 9 L -46 -13 L -13 -15 Z"
            fill={colors.yellow}
            stroke={colors.ink}
            strokeWidth={6}
            strokeLinejoin="round"
          />
        </g>
      )}
      <text
        y={175}
        textAnchor="middle"
        fontSize={36}
        fontWeight={800}
        fill={colors.ink}
        stroke={colors.white}
        strokeWidth={10}
        paintOrder="stroke"
      >
        {GAME_TITLES[gameId]}
      </text>
    </At>
  );
}

export function JourneyMap({ onOpenGame, onOpenStickers, onOpenGrownUps }: JourneyMapProps) {
  const { settings, stickerCounts, playEffect } = useAppState();

  // Greet once per visit to the map, not again on every settings change.
  const greeting = useRef(
    settings.isNarrationOn ? { line: formatLine(WELCOME_LINE, settings), voiceId: settings.voiceId } : null,
  );
  useEffect(() => {
    if (greeting.current !== null) speak(greeting.current.line, greeting.current.voiceId);
  }, []);

  const openGame = (gameId: GameId) => {
    playEffect('tap');
    onOpenGame(gameId);
  };

  return (
    <div className="scene" style={{ background: `linear-gradient(${colors.sky} 75%, ${colors.grass} 75%)` }}>
      <svg className="scene-art" viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} preserveAspectRatio="xMidYMid meet">
        <ellipse cx={400} cy={1080} rx={700} ry={380} fill={colors.grass} />
        <ellipse cx={1250} cy={1100} rx={800} ry={400} fill={colors.grassDark} opacity={0.6} />
        <path d={TRAIL_PATH} fill="none" stroke={colors.cream} strokeWidth={46} strokeLinecap="round" />
        <path
          d={TRAIL_PATH}
          fill="none"
          stroke={colors.plopLight}
          strokeWidth={10}
          strokeDasharray="4 30"
          strokeLinecap="round"
        />
        <text
          x={860}
          y={150}
          textAnchor="middle"
          fontSize={92}
          fontWeight={800}
          fill={colors.ink}
          stroke={colors.white}
          strokeWidth={18}
          paintOrder="stroke"
        >
          Plop's Big Trip
        </text>
        <At x={300} y={150} scale={0.7}>
          <g className="tap-target bob" onPointerDown={() => speak(formatLine(PLOP_LINE, settings), settings.voiceId)}>
            <Plop mood="excited" />
          </g>
        </At>
        {GAME_IDS.map((gameId, index) => (
          <Stop
            key={gameId}
            gameId={gameId}
            number={index + 1}
            hasSticker={stickerCounts[gameId] > 0}
            onOpen={() => openGame(gameId)}
          />
        ))}
      </svg>
      <button
        className="round-button"
        style={{ top: 'auto', bottom: 24, left: 24 }}
        onClick={onOpenStickers}
        aria-label="My stickers"
      >
        <StarIcon />
      </button>
      <HoldToOpenButton onOpen={onOpenGrownUps} />
    </div>
  );
}
