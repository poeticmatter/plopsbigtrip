import { useCallback, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Plop } from '../../shared/characters/Plop';
import { mixColor } from '../../shared/mixColor';
import { Mover } from '../../shared/motion';
import { colors } from '../../shared/theme';
import { FinishOverlay } from '../../shared/ui/FinishOverlay';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { TapTarget } from '../../shared/ui/svgHelpers';
import { useLater } from '../../shared/useLater';
import { useStepSequence, type GameStep } from '../../shared/useStepSequence';
import { AirPump } from './AirPump';
import { DIRT_SPECK_COUNT, HELPER_COUNT, HelperPool } from './HelperPool';
import { Bin, Ground, ScreenChannel, Tank, ToiletSign } from './PlantArt';
import { SortChute } from './SortChute';

type PlantStepId = 'sort' | 'pump' | 'gobble' | 'plantFood';

const STEPS: readonly GameStep<PlantStepId>[] = [
  {
    id: 'sort',
    line: 'Only {poop}, pee and toilet paper go in the toilet. Drag each thing into the bin, or into the toilet pipe!',
  },
  { id: 'pump', line: 'Plop rests in the big pool. The tiny helpers are sleepy. They need air! Push the pump down.' },
  {
    id: 'gobble',
    line: 'The helpers are awake! They clean the water by eating the dirty bits. Drag them to gobble up the dirt!',
  },
  { id: 'plantFood', line: 'The water is clean! Tap Plop for a surprise.' },
];

const PLANT_FOOD_LINE = 'Plop turned into plant food! Plop will help flowers grow.';
/** Waking the helpers clears the water a little; their eating does the rest. */
const CLARITY_FROM_AIR = 0.2;
const PLOP_IN_CHANNEL = { x: 130, y: 730 };
const PLOP_IN_TANK = { x: 1080, y: 690 };

function waterColor(clarity: number): string {
  return mixColor(colors.dirtyWater, colors.water, clarity);
}

export function CleaningPlant({ onHome }: { onHome: () => void }) {
  const { awardSticker, playEffect } = useAppState();
  const onFinish = useCallback(() => awardSticker('plant'), [awardSticker]);
  const { step, isFinished, currentLine, advance, restart } = useStepSequence(STEPS, onFinish);
  const later = useLater();

  const [isBusy, setIsBusy] = useState(false);
  /** Bumped on replay to give the sorting, pump and helpers a fresh start. */
  const [playCount, setPlayCount] = useState(0);
  const [isPlopInTank, setIsPlopInTank] = useState(false);
  const [awakeCount, setAwakeCount] = useState(0);
  const [eatenCount, setEatenCount] = useState(0);
  const [hasSprout, setHasSprout] = useState(false);
  const [lineOverride, setLineOverride] = useState<string | null>(null);

  const clarity =
    (CLARITY_FROM_AIR * awakeCount) / HELPER_COUNT + ((1 - CLARITY_FROM_AIR) * eatenCount) / DIRT_SPECK_COUNT;

  const busyFor = (durationMs: number, then: () => void) => {
    setIsBusy(true);
    later(() => {
      setIsBusy(false);
      then();
    }, durationMs);
  };

  const finishSorting = () => {
    playEffect('splash');
    setIsPlopInTank(true);
    busyFor(1800, advance);
  };

  const pushPump = () => {
    playEffect('pop');
    const count = Math.min(HELPER_COUNT, awakeCount + 1);
    setAwakeCount(count);
    if (count === HELPER_COUNT) busyFor(1600, advance);
  };

  const gobble = (count: number) => {
    setEatenCount(count);
    if (count === DIRT_SPECK_COUNT) busyFor(1200, advance);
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
    setPlayCount((count) => count + 1);
    setIsPlopInTank(false);
    setAwakeCount(0);
    setEatenCount(0);
    setHasSprout(false);
    setLineOverride(null);
    restart();
  };

  const isStep = (id: PlantStepId) => !isFinished && !isBusy && step.id === id;
  const plopSpot = isPlopInTank ? PLOP_IN_TANK : PLOP_IN_CHANNEL;
  const isPlopSleepy = isPlopInTank && awakeCount < HELPER_COUNT;

  return (
    <SceneFrame
      line={lineOverride ?? currentLine}
      background={colors.sky}
      onHome={onHome}
      overlay={isFinished && <FinishOverlay gameId="plant" onPlayAgain={playAgain} onHome={onHome} />}
    >
      <Ground />
      <ScreenChannel waterColor={waterColor(0)} />
      <ToiletSign />
      <Bin />
      <Tank waterColor={waterColor(clarity)} />
      <AirPump key={`pump${playCount}`} isActive={isStep('pump')} onPush={pushPump} />

      <Mover x={plopSpot.x} y={plopSpot.y} scale={isPlopInTank ? 0.6 : 0.35} durationMs={1500}>
        <TapTarget onTap={sprout} isActive={isStep('plantFood')}>
          <circle r={130} fill="transparent" />
          <g className={hasSprout ? 'pop-in' : undefined} key={hasSprout ? 'sprout' : 'plain'}>
            <Plop mood={hasSprout ? 'excited' : isPlopSleepy ? 'sleepy' : 'happy'} hasSprout={hasSprout} />
          </g>
        </TapTarget>
      </Mover>
      {isPlopSleepy && (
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

      <HelperPool key={`helpers${playCount}`} awakeCount={awakeCount} canGobble={isStep('gobble')} onGobble={gobble} />
      <SortChute
        key={`sort${playCount}`}
        isActive={isStep('sort')}
        onHint={setLineOverride}
        onAllSorted={finishSorting}
      />
    </SceneFrame>
  );
}
