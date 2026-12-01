import { useAppState } from '../../app/AppState';
import { GAME_IDS, GAME_TITLES } from '../../app/games';
import { colors } from '../../shared/theme';
import { GameArt } from '../../shared/ui/GameArt';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { Sticker } from '../../shared/ui/Sticker';
import { At } from '../../shared/ui/svgHelpers';

const FIRST_X = 200;
const SPACING = 300;

function bookLine(totalStickers: number): string {
  if (totalStickers === 0) return 'Your sticker book! Finish a game to get a sticker.';
  return `Your sticker book! You have ${totalStickers} ${totalStickers === 1 ? 'sticker' : 'stickers'}.`;
}

export function StickerBook({ onHome }: { onHome: () => void }) {
  const { stickerCounts } = useAppState();
  const totalStickers = GAME_IDS.reduce((total, gameId) => total + stickerCounts[gameId], 0);

  return (
    <SceneFrame line={bookLine(totalStickers)} background={colors.cream} onHome={onHome}>
      <rect x={60} y={260} width={1480} height={560} rx={50} fill={colors.white} stroke={colors.ink} strokeWidth={7} />
      {GAME_IDS.map((gameId, index) => {
        const count = stickerCounts[gameId];
        return (
          <At key={gameId} x={FIRST_X + index * SPACING} y={500}>
            <Sticker isEarned={count > 0}>
              <GameArt gameId={gameId} />
            </Sticker>
            <text y={190} textAnchor="middle" fontSize={34} fontWeight={800} fill={colors.ink}>
              {GAME_TITLES[gameId]}
            </text>
            {count > 0 && (
              <g transform="translate(90 -100)">
                <circle r={38} fill={colors.green} stroke={colors.ink} strokeWidth={5} />
                <text y={14} textAnchor="middle" fontSize={38} fontWeight={800} fill={colors.ink}>
                  {count}
                </text>
              </g>
            )}
          </At>
        );
      })}
    </SceneFrame>
  );
}
