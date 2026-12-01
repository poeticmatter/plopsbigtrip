import { useCallback, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Plop } from '../../shared/characters/Plop';
import { TinyHelper } from '../../shared/characters/TinyHelper';
import { mixColor } from '../../shared/mixColor';
import { Mover } from '../../shared/motion';
import { colors } from '../../shared/theme';
import { FinishOverlay } from '../../shared/ui/FinishOverlay';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { At, TapTarget } from '../../shared/ui/svgHelpers';
import { useLater } from '../../shared/useLater';
import { useStepSequence, type GameStep } from '../../shared/useStepSequence';
import { BIN_POSITION, Bin, Ground, Pump, PUMP_POSITION, ScreenChannel, Tank, TANK } from './PlantArt';
import { STRAY_ITEMS, StrayItem, type StrayItemKind } from './strayItems';

type PlantStepId = 'sort' | 'rest' | 'helpers' | 'plantFood';

const STEPS: readonly GameStep<PlantStepId>[] = [
  { id: 'sort', line: 'Only {poop}, pee and toilet paper go in the toilet. Tap the things that do not belong!' },
  { id: 'rest', line: 'Plop floats into a big, calm pool. Shh! Tap the pool so Plop can rest.' },
  { id: 'helpers', line: 'Tiny helpers clean the water. They love bubbles! Tap the bubble pump.' },
  { id: 'plantFood', line: 'The water is clean! Tap Plop for a surprise.' },
];

const PLANT_FOOD_LINE = 'Plop turned into plant food! Plop will help flowers grow.';
const PUMPS_NEEDED = 5;
const CLARITY_AFTER_REST = 0.15;
const ITEM_SPOTS: Record<StrayItemKind, { x: number; y: number }> = {
  sock: { x: 150, y: 735 },
  toy: { x: 300, y: 740 },
  wipe: { x: 450, y: 735 },
};
const PLOP_IN_CHANNEL = { x: 530, y: 725 };
const PLOP_IN_TANK = { x: 1080, y: 690 };
const HELPER_SPOTS = [
  { x: 850, y: 600, color: colors.purple },
  { x: 960, y: 790, color: colors.green },
  { x: 1270, y: 590, color: colors.orange },
  { x: 1320, y: 790, color: colors.pink },
];
const BUBBLE_XS = [800, 920, 1040, 1160, 1280, 1370];

function waterColor(clarity: number): string {
  return mixColor(colors.dirtyWater, colors.water, clarity);
}

export function CleaningPlant({ onHome }: { onHome: () => void }) {
  const { awardSticker, playEffect } = useAppState();
  const onFinish = useCallback(() => awardSticker('plant'), [awardSticker]);
  const { step, isFinished, currentLine, advance, restart } = useStepSequence(STEPS, onFinish);
  const later = useLater();

  const [isBusy, setIsBusy] = useState(false);
  const [binnedItems, setBinnedItems] = useState<StrayItemKind[]>([]);
  const [isPlopInTank, setIsPlopInTank] = useState(false);
  const [isPlopResting, setIsPlopResting] = useState(false);
  const [pumpCount, setPumpCount] = useState(0);
  const [hasSprout, setHasSprout] = useState(false);
  const [lineOverride, setLineOverride] = useState<string | null>(null);

  const clarity = isPlopResting ? CLARITY_AFTER_REST + ((1 - CLARITY_AFTER_REST) * pumpCount) / PUMPS_NEEDED : 0;

  const busyFor = (durationMs: number, then: () => void) => {
    setIsBusy(true);
    later(() => {
      setIsBusy(false);
      then();
    }, durationMs);
  };

  const binItem = (item: StrayItemKind) => {
    playEffect('pop');
    const binned = [...binnedItems, item];
    setBinnedItems(binned);
    if (binned.length < STRAY_ITEMS.length) return;
    busyFor(900, () => {
      playEffect('splash');
      setIsPlopInTank(true);
      busyFor(1600, advance);
    });
  };

  const rest = () => {
    playEffect('tap');
    setIsPlopResting(true);
    busyFor(1800, advance);
  };

  const pump = () => {
    playEffect('pop');
    const count = pumpCount + 1;
    setPumpCount(count);
    if (count >= PUMPS_NEEDED) busyFor(1500, advance);
  };

  const sprout = () => {
    playEffect('sparkle');
    setHasSprout(true);
    setLineOverride(PLANT_FOOD_LINE);
    busyFor(4500, () => {
      setLineOverride(null);
      advance();
    });
  };

  const playAgain = () => {
    setBinnedItems([]);
    setIsPlopInTank(false);
    setIsPlopResting(false);
    setPumpCount(0);
    setHasSprout(false);
    restart();
  };

  const isStep = (id: PlantStepId) => !isFinished && !isBusy && step.id === id;
  const plopSpot = isPlopInTank ? PLOP_IN_TANK : PLOP_IN_CHANNEL;

  return (
    <SceneFrame
      line={lineOverride ?? currentLine}
      background={colors.sky}
      onHome={onHome}
      overlay={isFinished && <FinishOverlay gameId="plant" onPlayAgain={playAgain} onHome={onHome} />}
    >
      <Ground />
      <ScreenChannel waterColor={waterColor(0)} />
      <Bin />
      <Pump />
      <TapTarget onTap={rest} isActive={isStep('rest')}>
        <Tank waterColor={waterColor(clarity)} />
      </TapTarget>

      {HELPER_SPOTS.map((helper, index) => (
        <At key={index} x={helper.x} y={helper.y} scale={0.8}>
          <g className="bob no-touch" style={{ animationDelay: `${index * 0.4}s` }}>
            <TinyHelper color={helper.color} />
          </g>
        </At>
      ))}

      {Array.from({ length: pumpCount }, (_, tap) =>
        BUBBLE_XS.map((x, index) => (
          <At key={`${tap}-${index}`} x={x + ((tap * 23) % 40)} y={TANK.bottom - 50}>
            <g className="rise no-touch" style={{ animationDelay: `${index * 0.12}s` }}>
              <circle r={14 + (index % 3) * 5} fill="#e8f8ffcc" stroke={colors.waterDeep} strokeWidth={3} />
            </g>
          </At>
        )),
      )}

      <At x={PUMP_POSITION.x} y={PUMP_POSITION.y - 82}>
        <TapTarget onTap={pump} isActive={isStep('helpers')}>
          <circle r={70} fill="transparent" />
          <circle r={36} fill={colors.yellow} stroke={colors.ink} strokeWidth={6} />
        </TapTarget>
      </At>

      {STRAY_ITEMS.map((item) => {
        const isBinned = binnedItems.includes(item);
        const spot = isBinned ? { x: BIN_POSITION.x, y: BIN_POSITION.y - 30 } : ITEM_SPOTS[item];
        return (
          <g
            key={item}
            className="smooth"
            style={{ opacity: isBinned ? 0 : 1, transitionDelay: isBinned ? '0.6s' : '0s' }}
          >
            <Mover x={spot.x} y={spot.y} scale={isBinned ? 0.5 : 1} durationMs={800}>
              <TapTarget onTap={() => binItem(item)} isActive={isStep('sort') && !isBinned}>
                <circle r={70} fill="transparent" />
                <StrayItem kind={item} />
              </TapTarget>
            </Mover>
          </g>
        );
      })}

      <Mover x={plopSpot.x} y={plopSpot.y} scale={isPlopInTank ? 0.6 : 0.35} durationMs={1500}>
        <TapTarget onTap={sprout} isActive={isStep('plantFood')}>
          <circle r={130} fill="transparent" />
          <g className={hasSprout ? 'pop-in' : undefined} key={hasSprout ? 'sprout' : 'plain'}>
            <Plop
              mood={hasSprout ? 'excited' : isPlopResting && pumpCount === 0 ? 'sleepy' : 'happy'}
              hasSprout={hasSprout}
            />
          </g>
        </TapTarget>
      </Mover>
      {isPlopResting && pumpCount === 0 && (
        <text
          x={PLOP_IN_TANK.x + 70}
          y={PLOP_IN_TANK.y - 90}
          fontSize={48}
          fontWeight={800}
          fill={colors.ink}
          className="fade-in no-touch"
        >
          z z z
        </text>
      )}
    </SceneFrame>
  );
}
