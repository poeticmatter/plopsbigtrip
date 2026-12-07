import { useCallback, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Plop } from '../../shared/characters/Plop';
import { mixColor } from '../../shared/mixColor';
import { colors } from '../../shared/theme';
import { FinishOverlay } from '../../shared/ui/FinishOverlay';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { At, TapTarget } from '../../shared/ui/svgHelpers';
import { useLater } from '../../shared/useLater';
import { useStepSequence, type GameStep } from '../../shared/useStepSequence';
import { PAIR_LINES, type CritterKind } from './critters';
import { Landscape, OutflowPipe } from './RiverArt';
import { RiverMemory } from './RiverMemory';
import { TurningValve } from './TurningValve';
import { WateringGarden } from './WateringGarden';

type RiverStepId = 'open' | 'pairs' | 'water' | 'goodbye';

const STEPS: readonly GameStep<RiverStepId>[] = [
  { id: 'open', line: 'Clean water goes back to the river. Turn the wheel round and round!' },
  { id: 'pairs', line: 'Clean water makes a happy home. Tap two ripples. Can you find two the same?' },
  { id: 'water', line: 'Plop is plant food now! Drag the watering can over the seeds to help them grow.' },
  {
    id: 'goodbye',
    line: 'Thank you for helping Plop’s big trip! Every {poop} in the toilet starts a new trip. Tap Plop to wave bye-bye!',
  },
];

const MURKY_RIVER = '#a9c3c9';
const PLOP_ON_BANK = { x: 930, y: 470 };

export function BackToRiver({ onHome }: { onHome: () => void }) {
  const { awardSticker, playEffect } = useAppState();
  const onFinish = useCallback(() => awardSticker('river'), [awardSticker]);
  const { step, isFinished, currentLine, advance, restart } = useStepSequence(STEPS, onFinish);
  const later = useLater();

  const [isBusy, setIsBusy] = useState(false);
  /** Bumped on replay to give the valve, the pairs game and the garden a fresh start. */
  const [playCount, setPlayCount] = useState(0);
  const [openness, setOpenness] = useState(0);
  const [pairLine, setPairLine] = useState<string | null>(null);
  const [haveFlowersGrown, setHaveFlowersGrown] = useState(false);
  const [isWaving, setIsWaving] = useState(false);

  const busyFor = (durationMs: number, then: () => void) => {
    setIsBusy(true);
    later(() => {
      setIsBusy(false);
      then();
    }, durationMs);
  };

  const turnValve = (nextOpenness: number) => {
    setOpenness(nextOpenness);
    if (nextOpenness < 1) return;
    playEffect('splash');
    busyFor(1800, advance);
  };

  const findPair = (kind: CritterKind) => setPairLine(PAIR_LINES[kind]);

  const finishPairs = () =>
    busyFor(3000, () => {
      setPairLine(null);
      advance();
    });

  const finishWatering = () => {
    setHaveFlowersGrown(true);
    busyFor(1800, advance);
  };

  const waveBye = () => {
    playEffect('chime');
    setIsWaving(true);
    busyFor(2000, advance);
  };

  const playAgain = () => {
    setPlayCount((count) => count + 1);
    setOpenness(0);
    setPairLine(null);
    setHaveFlowersGrown(false);
    setIsWaving(false);
    restart();
  };

  const isStep = (id: RiverStepId) => !isFinished && !isBusy && step.id === id;

  return (
    <SceneFrame
      line={pairLine ?? currentLine}
      background={colors.sky}
      onHome={onHome}
      overlay={isFinished && <FinishOverlay gameId="river" onPlayAgain={playAgain} onHome={onHome} />}
    >
      <Landscape riverColor={mixColor(MURKY_RIVER, colors.water, openness)} />
      <OutflowPipe flow={openness} />
      <TurningValve key={`valve${playCount}`} isActive={isStep('open')} onTurn={turnValve} />
      <RiverMemory key={`pairs${playCount}`} isActive={isStep('pairs')} onMatch={findPair} onCleared={finishPairs} />
      <At x={PLOP_ON_BANK.x} y={PLOP_ON_BANK.y} scale={0.45}>
        <TapTarget onTap={waveBye} isActive={isStep('goodbye')}>
          <circle r={130} fill="transparent" />
          <g className={isWaving ? 'wiggle' : undefined}>
            <Plop hasSprout mood={isWaving || haveFlowersGrown ? 'excited' : 'happy'} />
          </g>
        </TapTarget>
      </At>
      <WateringGarden key={`garden${playCount}`} isActive={isStep('water')} onAllGrown={finishWatering} />
    </SceneFrame>
  );
}
