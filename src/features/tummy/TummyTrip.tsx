import { useCallback, useRef, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Plop } from '../../shared/characters/Plop';
import { Mover, usePathTravel } from '../../shared/motion';
import { colors } from '../../shared/theme';
import { FinishOverlay } from '../../shared/ui/FinishOverlay';
import { ToiletSide } from '../../shared/ui/GameArt';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { At, TapTarget } from '../../shared/ui/svgHelpers';
import { useLater } from '../../shared/useLater';
import { useStepSequence, type GameStep } from '../../shared/useStepSequence';
import { BODY_EXIT, BodyArt, MOUTH, Stomach } from './BodyArt';
import { Food, FOOD_KINDS, type FoodKind } from './foods';

type TummyStepId = 'eat' | 'squish' | 'sparkles' | 'meetPlop' | 'goToToilet';

const STEPS: readonly GameStep<TummyStepId>[] = [
  { id: 'eat', line: '{Poop} starts out as yummy food. Pick a food!' },
  { id: 'squish', line: 'Your tummy squishes the food. Tap the tummy!' },
  { id: 'sparkles', line: 'The long tube keeps the good stuff for your body. Tap the sparkles!' },
  { id: 'meetPlop', line: 'The leftovers turn into {poop}. Everybody makes {poop}! Say hi to Plop!' },
  { id: 'goToToilet', line: 'Plop is ready to come out. Plop wants to go in the toilet. Tap the toilet!' },
];

const SQUISHES_NEEDED = 3;
const FOOD_SPOTS: Record<FoodKind, { x: number; y: number }> = {
  apple: { x: 1060, y: 560 },
  banana: { x: 1260, y: 560 },
  carrot: { x: 1460, y: 560 },
};
/** Sparkles sit along the long tube; each flies to a part of the body it helps. */
const SPARKLES = [
  { from: { x: 560, y: 560 }, to: { x: 620, y: 140 } },
  { from: { x: 700, y: 600 }, to: { x: 830, y: 650 } },
  { from: { x: 540, y: 680 }, to: { x: 410, y: 650 } },
  { from: { x: 700, y: 730 }, to: { x: 620, y: 920 } },
];
const TOILET_SPOT = { x: 1240, y: 700 };

type TravellerLook = 'hidden' | 'food' | 'mush' | 'plop';

function Sparkle() {
  return (
    <path
      d="M 0 -34 L 9 -9 L 34 0 L 9 9 L 0 34 L -9 9 L -34 0 L -9 -9 Z"
      fill={colors.yellow}
      stroke={colors.ink}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  );
}

export function TummyTrip({ onHome }: { onHome: () => void }) {
  const { awardSticker, playEffect } = useAppState();
  const onFinish = useCallback(() => awardSticker('tummy'), [awardSticker]);
  const { step, isFinished, currentLine, advance, restart } = useStepSequence(STEPS, onFinish);
  const later = useLater();

  const foodPipeRef = useRef<SVGPathElement>(null);
  const longTubeRef = useRef<SVGPathElement>(null);
  const traveller = usePathTravel(MOUTH);

  const [isBusy, setIsBusy] = useState(false);
  const [chosenFood, setChosenFood] = useState<FoodKind | null>(null);
  const [isMouthOpen, setIsMouthOpen] = useState(false);
  const [look, setLook] = useState<TravellerLook>('hidden');
  const [squishCount, setSquishCount] = useState(0);
  const [collectedSparkles, setCollectedSparkles] = useState<number[]>([]);
  const [isPlopExcited, setIsPlopExcited] = useState(false);
  const [isPlopInToilet, setIsPlopInToilet] = useState(false);

  const busyFor = (durationMs: number, then: () => void) => {
    setIsBusy(true);
    later(() => {
      setIsBusy(false);
      then();
    }, durationMs);
  };

  const travelThenAdvance = (
    path: SVGPathElement | null,
    fromFraction: number,
    toFraction: number,
    onArrive?: () => void,
  ) => {
    if (path === null) throw new Error('Tummy Trip: tube path is not mounted yet.');
    setIsBusy(true);
    traveller.travel({
      path,
      fromFraction,
      toFraction,
      durationMs: 1700,
      onArrive: () => {
        onArrive?.();
        setIsBusy(false);
        advance();
      },
    });
  };

  const eat = (food: FoodKind) => {
    setChosenFood(food);
    setIsMouthOpen(true);
    playEffect('tap');
    busyFor(900, () => {
      playEffect('chomp');
      setIsMouthOpen(false);
      setLook('food');
      travelThenAdvance(foodPipeRef.current, 0, 1);
    });
  };

  const squish = () => {
    playEffect('squish');
    const count = squishCount + 1;
    setSquishCount(count);
    if (count < SQUISHES_NEEDED) return;
    setLook('mush');
    travelThenAdvance(longTubeRef.current, 0, 0.5);
  };

  const collectSparkle = (index: number) => {
    playEffect('sparkle');
    const collected = [...collectedSparkles, index];
    setCollectedSparkles(collected);
    if (collected.length < SPARKLES.length) return;
    busyFor(800, () =>
      travelThenAdvance(longTubeRef.current, 0.5, 1, () => {
        setLook('plop');
        playEffect('pop');
      }),
    );
  };

  const sayHi = () => {
    playEffect('pop');
    setIsPlopExcited(true);
    busyFor(1600, advance);
  };

  const goToToilet = () => {
    playEffect('tap');
    setIsPlopInToilet(true);
    busyFor(1300, () => {
      playEffect('plop');
      advance();
    });
  };

  const playAgain = () => {
    setChosenFood(null);
    setLook('hidden');
    setSquishCount(0);
    setCollectedSparkles([]);
    setIsPlopExcited(false);
    setIsPlopInToilet(false);
    traveller.setPoint(MOUTH);
    restart();
  };

  const isStep = (id: TummyStepId) => !isFinished && !isBusy && step.id === id;
  const plopSpot = isPlopInToilet ? { x: TOILET_SPOT.x - 20, y: TOILET_SPOT.y - 50 } : BODY_EXIT;

  return (
    <SceneFrame
      line={currentLine}
      background="#ffeedd"
      onHome={onHome}
      overlay={isFinished && <FinishOverlay gameId="tummy" onPlayAgain={playAgain} onHome={onHome} />}
    >
      {/* Shrunk a little so the child's head stays clear of the caption at the top. */}
      <g transform="translate(110 130) scale(0.86)">
        <BodyArt isMouthOpen={isMouthOpen} foodPipeRef={foodPipeRef} longTubeRef={longTubeRef} />
        <TapTarget onTap={squish} isActive={isStep('squish')}>
          <g key={squishCount} className={squishCount > 0 ? 'squish' : undefined}>
            <Stomach />
          </g>
        </TapTarget>

        {(look === 'food' || look === 'mush') && chosenFood !== null && (
          <At x={traveller.point.x} y={traveller.point.y} scale={look === 'food' ? 0.28 : 0.2}>
            {look === 'food' ? (
              <Food kind={chosenFood} />
            ) : (
              <circle r={70} fill={colors.plopLight} stroke={colors.ink} strokeWidth={10} />
            )}
          </At>
        )}

        {FOOD_KINDS.map((food) => {
          const isChosen = chosenFood === food;
          if (chosenFood !== null && (!isChosen || look !== 'hidden')) return null;
          const spot = isChosen ? MOUTH : FOOD_SPOTS[food];
          return (
            <Mover key={food} x={spot.x} y={spot.y} scale={isChosen ? 0.3 : 1} durationMs={850}>
              <TapTarget onTap={() => eat(food)} isActive={isStep('eat')}>
                <circle r={80} fill="transparent" />
                <Food kind={food} />
              </TapTarget>
            </Mover>
          );
        })}

        {step.id === 'sparkles' &&
          SPARKLES.map((sparkle, index) => {
            const isCollected = collectedSparkles.includes(index);
            const spot = isCollected ? sparkle.to : sparkle.from;
            return (
              <g
                key={index}
                className="smooth"
                style={{ opacity: isCollected ? 0 : 1, transitionDelay: isCollected ? '0.5s' : '0s' }}
              >
                <Mover x={spot.x} y={spot.y} scale={isCollected ? 0.6 : 1} durationMs={800}>
                  <TapTarget onTap={() => collectSparkle(index)} isActive={isStep('sparkles') && !isCollected}>
                    <circle r={50} fill="transparent" />
                    <Sparkle />
                  </TapTarget>
                </Mover>
              </g>
            );
          })}

        {(step.id === 'goToToilet' || isFinished) && (
          <At x={TOILET_SPOT.x} y={TOILET_SPOT.y} scale={2}>
            <TapTarget onTap={goToToilet} isActive={isStep('goToToilet') && !isPlopInToilet}>
              <circle r={90} fill="transparent" />
              <ToiletSide outlineWidth={3} />
            </TapTarget>
          </At>
        )}

        {look === 'plop' && (
          <Mover x={plopSpot.x} y={plopSpot.y} scale={isPlopInToilet ? 0.55 : 0.4} durationMs={1200}>
            <TapTarget onTap={sayHi} isActive={isStep('meetPlop')}>
              <circle r={110} fill="transparent" />
              <g className={isPlopExcited ? 'wiggle' : undefined}>
                <Plop mood={isPlopExcited ? 'excited' : 'happy'} />
              </g>
            </TapTarget>
          </Mover>
        )}
      </g>
    </SceneFrame>
  );
}
