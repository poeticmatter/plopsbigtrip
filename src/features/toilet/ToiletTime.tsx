import { useCallback, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Plop } from '../../shared/characters/Plop';
import { Mover } from '../../shared/motion';
import { colors } from '../../shared/theme';
import { FinishOverlay } from '../../shared/ui/FinishOverlay';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { At, TapTarget } from '../../shared/ui/svgHelpers';
import { useLater } from '../../shared/useLater';
import { useStepSequence } from '../../shared/useStepSequence';
import {
  BOWL_WINDOW,
  BowlWindow,
  FLUSH_HANDLE_POSITION,
  FlushHandle,
  PAPER_POSITION,
  PaperRoll,
  Room,
  Sink,
  STOOL_BY_TOILET,
  STOOL_START,
  StepStool,
  Toilet,
} from './BathroomArt';
import { MOUTH_WHILE_LEANING, SittingKid, StandingKid } from './KidPoses';
import { RoutineStrip } from './RoutineStrip';
import {
  BUBBLES_NEEDED,
  FLUSH_COUNTDOWN,
  FLUSH_LINE,
  SCRUBS_NEEDED,
  TOILET_STEPS,
  type ToiletStepId,
} from './toiletSteps';

const STEP_IDS = TOILET_STEPS.map((step) => step.id);
const COUNTDOWN_STEP_MS = 1100;
/** Leaves time for the flush line to be spoken before the sticker screen. */
const AFTER_FLUSH_MS = 6500;

function Bubble({ index, x, y }: { index: number; x: number; y: number }) {
  const drift = ((index * 37) % 60) - 30;
  return (
    <g transform={`translate(${x + drift} ${y})`}>
      <g className="rise">
        <circle r={26 + (index % 3) * 6} fill="#e8f8ffcc" stroke={colors.waterDeep} strokeWidth={4} />
        <circle cx={-8} cy={-8} r={6} fill={colors.white} />
      </g>
    </g>
  );
}

export function ToiletTime({ onHome }: { onHome: () => void }) {
  const { awardSticker, playEffect, playFlush } = useAppState();
  const onFinish = useCallback(() => awardSticker('toilet'), [awardSticker]);
  const { step, stepIndex, isFinished, currentLine, advance, restart } = useStepSequence(TOILET_STEPS, onFinish);
  const later = useLater();

  const [isBusy, setIsBusy] = useState(false);
  const [arePantsDown, setArePantsDown] = useState(false);
  const [isStoolPlaced, setIsStoolPlaced] = useState(false);
  const [isSitting, setIsSitting] = useState(false);
  const [isLeaning, setIsLeaning] = useState(false);
  const [bubbleCount, setBubbleCount] = useState(0);
  const [isPlopInBowl, setIsPlopInBowl] = useState(false);
  const [isPaperFlying, setIsPaperFlying] = useState(false);
  const [scrubCount, setScrubCount] = useState(0);
  const [isFlushing, setIsFlushing] = useState(false);
  const [countdownLine, setCountdownLine] = useState<string | null>(null);

  const busyFor = (durationMs: number, then: () => void) => {
    setIsBusy(true);
    later(() => {
      setIsBusy(false);
      then();
    }, durationMs);
  };

  const handlers: Record<ToiletStepId, () => void> = {
    pantsDown: () => {
      playEffect('tap');
      setArePantsDown(true);
      busyFor(700, advance);
    },
    stool: () => {
      playEffect('tap');
      setIsStoolPlaced(true);
      busyFor(1000, advance);
    },
    sit: () => {
      playEffect('tap');
      setIsSitting(true);
      busyFor(800, advance);
    },
    lean: () => {
      playEffect('tap');
      setIsLeaning(true);
      busyFor(800, advance);
    },
    bubbles: () => {
      playEffect('pop');
      const count = bubbleCount + 1;
      setBubbleCount(count);
      if (count >= BUBBLES_NEEDED) busyFor(1500, advance);
    },
    plop: () => {
      playEffect('plop');
      setIsPlopInBowl(true);
      busyFor(1200, advance);
    },
    wipe: () => {
      playEffect('tap');
      setIsPaperFlying(true);
      busyFor(1100, advance);
    },
    pantsUp: () => {
      playEffect('tap');
      setIsSitting(false);
      setIsLeaning(false);
      setArePantsDown(false);
      busyFor(800, advance);
    },
    wash: () => {
      playEffect('pop');
      const count = scrubCount + 1;
      setScrubCount(count);
      if (count >= SCRUBS_NEEDED) busyFor(1200, advance);
    },
    flush: () => {
      setIsBusy(true);
      FLUSH_COUNTDOWN.forEach((number, index) => later(() => setCountdownLine(number), index * COUNTDOWN_STEP_MS));
      later(() => {
        setCountdownLine(FLUSH_LINE);
        setIsFlushing(true);
        playFlush();
      }, FLUSH_COUNTDOWN.length * COUNTDOWN_STEP_MS);
      later(
        () => {
          setIsBusy(false);
          setCountdownLine(null);
          advance();
        },
        FLUSH_COUNTDOWN.length * COUNTDOWN_STEP_MS + AFTER_FLUSH_MS,
      );
    },
  };

  const playAgain = () => {
    setArePantsDown(false);
    setIsStoolPlaced(false);
    setIsSitting(false);
    setIsLeaning(false);
    setBubbleCount(0);
    setIsPlopInBowl(false);
    setIsPaperFlying(false);
    setScrubCount(0);
    setIsFlushing(false);
    restart();
  };

  const isStep = (id: ToiletStepId) => !isFinished && !isBusy && step.id === id;
  const tapFor = (id: ToiletStepId) => handlers[id];
  const kidStep = (['pantsDown', 'lean', 'bubbles', 'plop', 'pantsUp'] as const).find((id) => isStep(id));
  const stool = isStoolPlaced ? STOOL_BY_TOILET : STOOL_START;
  const paperSpot = isPaperFlying ? BOWL_WINDOW : { x: PAPER_POSITION.x + 20, y: PAPER_POSITION.y + 70 };
  const isCountingDown = countdownLine !== null && countdownLine.length === 1;

  return (
    <SceneFrame
      line={countdownLine ?? currentLine}
      background={colors.tile}
      onHome={onHome}
      overlay={isFinished && <FinishOverlay gameId="toilet" onPlayAgain={playAgain} onHome={onHome} />}
    >
      <Room />
      <TapTarget onTap={tapFor('wash')} isActive={isStep('wash')}>
        <Sink />
      </TapTarget>
      {Array.from({ length: scrubCount * 2 }, (_, index) => (
        <Bubble key={`scrub${index}`} index={index} x={175} y={560} />
      ))}

      <TapTarget onTap={tapFor('sit')} isActive={isStep('sit')}>
        <Toilet />
      </TapTarget>
      <At x={FLUSH_HANDLE_POSITION.x} y={FLUSH_HANDLE_POSITION.y}>
        <TapTarget onTap={tapFor('flush')} isActive={isStep('flush')}>
          <circle cx={-30} r={60} fill="transparent" />
          <FlushHandle isPressed={isFlushing} />
        </TapTarget>
      </At>
      <BowlWindow isSwirling={isFlushing} />
      {isPlopInBowl && (
        <At x={BOWL_WINDOW.x} y={BOWL_WINDOW.y - 8} scale={0.3}>
          <g className={isFlushing ? 'swirl-away' : 'pop-in'}>
            <Plop mood={isFlushing ? 'excited' : 'happy'} />
          </g>
        </At>
      )}

      <At x={PAPER_POSITION.x} y={PAPER_POSITION.y}>
        <TapTarget onTap={tapFor('wipe')} isActive={isStep('wipe')}>
          <circle r={80} fill="transparent" />
          <PaperRoll />
        </TapTarget>
      </At>
      {isPaperFlying && !isFlushing && (
        <g className="fade-in">
          <Mover x={paperSpot.x} y={paperSpot.y} scale={0.6}>
            <rect
              x={-30}
              y={-24}
              width={60}
              height={48}
              rx={6}
              fill={colors.white}
              stroke={colors.ink}
              strokeWidth={5}
            />
          </Mover>
        </g>
      )}

      <Mover x={stool.x} y={stool.y} durationMs={900}>
        <TapTarget onTap={tapFor('stool')} isActive={isStep('stool')}>
          <StepStool />
        </TapTarget>
      </Mover>

      <TapTarget onTap={kidStep === undefined ? () => undefined : tapFor(kidStep)} isActive={kidStep !== undefined}>
        {isSitting ? (
          <SittingKid arePantsDown={arePantsDown} isLeaning={isLeaning} />
        ) : (
          <StandingKid arePantsDown={arePantsDown} />
        )}
      </TapTarget>
      {Array.from({ length: bubbleCount }, (_, index) => (
        <Bubble key={`blow${index}`} index={index} x={MOUTH_WHILE_LEANING.x - 40} y={MOUTH_WHILE_LEANING.y} />
      ))}

      {isCountingDown && (
        <g key={countdownLine} className="pop-in">
          <circle cx={1340} cy={330} r={110} fill={colors.yellow} stroke={colors.ink} strokeWidth={8} />
          <text x={1340} y={370} textAnchor="middle" fontSize={130} fontWeight={800} fill={colors.ink}>
            {countdownLine}
          </text>
        </g>
      )}

      <RoutineStrip stepIds={STEP_IDS} currentIndex={isFinished ? STEP_IDS.length : stepIndex} />
    </SceneFrame>
  );
}
