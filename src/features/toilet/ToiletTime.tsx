import { useCallback, useRef, useState } from 'react';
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
import { BreathingPinwheel } from './BreathingPinwheel';
import { SittingKid, StandingKid } from './KidPoses';
import { RoutineStrip } from './RoutineStrip';
import {
  BREATHS_NEEDED,
  FLUSH_COUNTDOWN,
  FLUSH_LINE,
  SOAP_BUBBLES_NEEDED,
  TOILET_STEPS,
  type ToiletStepId,
} from './toiletSteps';
import { useRubbing } from './useRubbing';

const STEP_IDS = TOILET_STEPS.map((step) => step.id);
const COUNTDOWN_STEP_MS = 1100;
/** Leaves time for the flush line to be spoken before the next step. */
const AFTER_FLUSH_MS = 6500;
const WALK_TO_SINK_MS = 1400;
/** The standing child is drawn by the sink; this shifts them over to stand beside the toilet. */
const STANDING_BY_TOILET_X = 180;
const PINWHEEL = { x: 660, y: 390, hand: { x: 750, y: 520 } };
const RUB_DISTANCE_PER_BUBBLE = 90;
const RUB_AREA = { x: 40, y: 440, width: 520, height: 360 };
const FOAM_SPOTS = [
  { x: 262, y: 640 },
  { x: 458, y: 640 },
  { x: 230, y: 690 },
  { x: 490, y: 690 },
  { x: 290, y: 700 },
  { x: 428, y: 700 },
  { x: 250, y: 740 },
  { x: 470, y: 740 },
];

function Foam({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="pop-in no-touch">
        <circle r={24} fill="#f4fbffee" stroke={colors.waterDeep} strokeWidth={4} />
        <circle cx={-7} cy={-7} r={6} fill={colors.white} />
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
  const [breathCount, setBreathCount] = useState(0);
  const [isPlopInBowl, setIsPlopInBowl] = useState(false);
  const [isPaperFlying, setIsPaperFlying] = useState(false);
  const [isFlushing, setIsFlushing] = useState(false);
  const [countdownLine, setCountdownLine] = useState<string | null>(null);
  const [isAtSink, setIsAtSink] = useState(false);
  const [foamCount, setFoamCount] = useState(0);
  // Rubbing sends many pointer moves between renders; the ref keeps the count exact.
  const foamCountRef = useRef(0);

  const busyFor = (durationMs: number, then: () => void) => {
    setIsBusy(true);
    later(() => {
      setIsBusy(false);
      then();
    }, durationMs);
  };

  const isStep = (id: ToiletStepId) => !isFinished && !isBusy && step.id === id;

  const startFlush = () => {
    setIsBusy(true);
    const flushAt = FLUSH_COUNTDOWN.length * COUNTDOWN_STEP_MS;
    FLUSH_COUNTDOWN.forEach((number, index) => later(() => setCountdownLine(number), index * COUNTDOWN_STEP_MS));
    later(() => {
      setCountdownLine(FLUSH_LINE);
      setIsFlushing(true);
      playFlush();
    }, flushAt);
    later(() => setIsAtSink(true), flushAt + AFTER_FLUSH_MS - WALK_TO_SINK_MS);
    later(() => {
      setIsBusy(false);
      setCountdownLine(null);
      advance();
    }, flushAt + AFTER_FLUSH_MS);
  };

  const handlers: Record<Exclude<ToiletStepId, 'breathe' | 'wash'>, () => void> = {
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
    standUp: () => {
      playEffect('tap');
      setIsSitting(false);
      setIsLeaning(false);
      busyFor(800, advance);
    },
    pantsUp: () => {
      playEffect('tap');
      setArePantsDown(false);
      busyFor(800, advance);
    },
    flush: startFlush,
  };

  const breatheOut = () => {
    playEffect('breeze');
    const count = breathCount + 1;
    setBreathCount(count);
    // Wait for the pinwheel to stop spinning before moving on.
    if (count >= BREATHS_NEEDED) busyFor(2400, advance);
  };

  const scrub = () => {
    if (foamCountRef.current >= SOAP_BUBBLES_NEEDED) return;
    foamCountRef.current += 1;
    setFoamCount(foamCountRef.current);
    playEffect('pop');
    if (foamCountRef.current === SOAP_BUBBLES_NEEDED) {
      busyFor(900, () => {
        playEffect('splash');
        setFoamCount(0);
        busyFor(1300, advance);
      });
    }
  };
  const rubSurface = useRubbing(RUB_DISTANCE_PER_BUBBLE, scrub);

  const playAgain = () => {
    setArePantsDown(false);
    setIsStoolPlaced(false);
    setIsSitting(false);
    setIsLeaning(false);
    setBreathCount(0);
    setIsPlopInBowl(false);
    setIsPaperFlying(false);
    setIsFlushing(false);
    setIsAtSink(false);
    foamCountRef.current = 0;
    setFoamCount(0);
    restart();
  };

  const kidStep = (['pantsDown', 'lean', 'plop', 'standUp', 'pantsUp'] as const).find((id) => isStep(id));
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
      <g className={isStep('wash') ? 'breathe' : undefined}>
        <Sink />
      </g>

      <TapTarget onTap={handlers.sit} isActive={isStep('sit')}>
        <Toilet />
      </TapTarget>
      <At x={FLUSH_HANDLE_POSITION.x} y={FLUSH_HANDLE_POSITION.y}>
        <TapTarget onTap={handlers.flush} isActive={isStep('flush')}>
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
        <TapTarget onTap={handlers.wipe} isActive={isStep('wipe')}>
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
        <TapTarget onTap={handlers.stool} isActive={isStep('stool')}>
          <StepStool />
        </TapTarget>
      </Mover>

      <TapTarget onTap={kidStep === undefined ? () => undefined : handlers[kidStep]} isActive={kidStep !== undefined}>
        {isSitting ? (
          <SittingKid arePantsDown={arePantsDown} isLeaning={isLeaning} />
        ) : (
          <Mover x={isAtSink ? 0 : STANDING_BY_TOILET_X} y={0} durationMs={WALK_TO_SINK_MS}>
            <StandingKid arePantsDown={arePantsDown} />
          </Mover>
        )}
      </TapTarget>

      {step.id === 'breathe' && !isFinished && (
        <g className="pop-in">
          <BreathingPinwheel
            x={PINWHEEL.x}
            y={PINWHEEL.y}
            hand={PINWHEEL.hand}
            isActive={isStep('breathe')}
            breathsDone={breathCount}
            breathsNeeded={BREATHS_NEEDED}
            onBreathOut={breatheOut}
          />
        </g>
      )}

      {FOAM_SPOTS.slice(0, foamCount).map((spot) => (
        <Foam key={`${spot.x}-${spot.y}`} x={spot.x} y={spot.y} />
      ))}
      {isStep('wash') && <rect {...RUB_AREA} fill="transparent" {...rubSurface} />}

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
