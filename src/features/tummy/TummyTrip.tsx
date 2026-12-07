import { useCallback, useRef, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Plop } from '../../shared/characters/Plop';
import { mixColor } from '../../shared/mixColor';
import { Mover, usePathTravel, type Point } from '../../shared/motion';
import { colors, SCENE_HEIGHT, SCENE_WIDTH } from '../../shared/theme';
import { FinishOverlay } from '../../shared/ui/FinishOverlay';
import { ToiletSide } from '../../shared/ui/GameArt';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { At, TapTarget } from '../../shared/ui/svgHelpers';
import { useDrag } from '../../shared/useDrag';
import { useLater } from '../../shared/useLater';
import { useStepSequence, type GameStep } from '../../shared/useStepSequence';
import { BodyArt, Head, LONG_TUBE_WIDTH, MOUTH, Stomach, TubeBulge } from './BodyArt';
import { Food, FOOD_KINDS, type FoodKind } from './foods';
import { useTubeSqueeze, type SqueezeMove } from './useTubeSqueeze';

type TummyStepId = 'eat' | 'squish' | 'squeeze' | 'meetPlop' | 'goToToilet';

const STEPS: readonly GameStep<TummyStepId>[] = [
  { id: 'eat', line: '{Poop} starts out as yummy food. Pick a food!' },
  { id: 'squish', line: 'Your tummy squishes the food into mush. Tap the tummy!' },
  {
    id: 'squeeze',
    line: 'The long, twisty tube keeps the good stuff for your body. Drag the mush all the way through!',
  },
  { id: 'meetPlop', line: 'The leftovers turn into {poop}. Everybody makes {poop}! Say hi to Plop!' },
  { id: 'goToToilet', line: 'Plop is ready to come out. Plop wants to go in the toilet. Tap the toilet!' },
];

/** Where the body group sits on screen: the whole child, or zoomed in on the tummy for the squeeze. */
interface Camera {
  x: number;
  y: number;
  scale: number;
}
// Shrunk a little so the child's head stays clear of the caption at the top.
const WIDE_CAMERA: Camera = { x: 110, y: 130, scale: 0.86 };
const TUMMY_CAMERA: Camera = { x: -440, y: -660, scale: 2 };
const ZOOM_MS = 1400;

const SQUISHES_NEEDED = 3;
const FOOD_SCALE = 0.28;
const FOOD_SHRINK_PER_SQUISH = 0.05;
const FOOD_SPOTS: Record<FoodKind, Point> = {
  apple: { x: 1060, y: 560 },
  banana: { x: 1260, y: 560 },
  carrot: { x: 1460, y: 560 },
};
const LUMP_RADIUS = 20;
const SQUISH_SOUND_EVERY = 15;
/** Sparkles sit along the long tube; as the mush passes, each one flies off to a part of the body it helps. */
const SPARKLES: readonly { atProgress: number; to: Point }[] = [
  { atProgress: 0.15, to: { x: 620, y: 140 } },
  { atProgress: 0.38, to: { x: 830, y: 650 } },
  { atProgress: 0.6, to: { x: 410, y: 650 } },
  { atProgress: 0.82, to: { x: 620, y: 960 } },
];
const PLOP_IN_BODY = { x: 620, y: 790 };
const PLOP_SCALE = 0.36;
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

function toBodyPoint(scenePoint: Point, camera: Camera): Point {
  return { x: (scenePoint.x - camera.x) / camera.scale, y: (scenePoint.y - camera.y) / camera.scale };
}

function hasPassed(move: SqueezeMove, index: number): boolean {
  return move.fromIndex < index && move.toIndex >= index;
}

export function TummyTrip({ onHome }: { onHome: () => void }) {
  const { awardSticker, playEffect } = useAppState();
  const onFinish = useCallback(() => awardSticker('tummy'), [awardSticker]);
  const { step, isFinished, currentLine, advance, restart } = useStepSequence(STEPS, onFinish);
  const later = useLater();

  const foodPipeRef = useRef<SVGPathElement>(null);
  const longTubeRef = useRef<SVGPathElement>(null);
  const traveller = usePathTravel(MOUTH);
  const squeeze = useTubeSqueeze();

  const [isBusy, setIsBusy] = useState(false);
  const [camera, setCamera] = useState(WIDE_CAMERA);
  const [chosenFood, setChosenFood] = useState<FoodKind | null>(null);
  const [isMouthOpen, setIsMouthOpen] = useState(false);
  const [look, setLook] = useState<TravellerLook>('hidden');
  const [squishCount, setSquishCount] = useState(0);
  const [isPlopExcited, setIsPlopExcited] = useState(false);
  const [isPlopInToilet, setIsPlopInToilet] = useState(false);

  const busyFor = (durationMs: number, then: () => void) => {
    setIsBusy(true);
    later(() => {
      setIsBusy(false);
      then();
    }, durationMs);
  };

  const sparkleIndex = (atProgress: number) => Math.round(atProgress * squeeze.lastIndex);

  const eat = (food: FoodKind) => {
    setChosenFood(food);
    setIsMouthOpen(true);
    playEffect('tap');
    busyFor(900, () => {
      playEffect('chomp');
      setIsMouthOpen(false);
      setLook('food');
      const foodPipe = foodPipeRef.current;
      if (foodPipe === null) throw new Error('Tummy Trip: food pipe is not mounted yet.');
      setIsBusy(true);
      traveller.travel({
        path: foodPipe,
        fromFraction: 0,
        toFraction: 1,
        durationMs: 1700,
        onArrive: () => {
          setIsBusy(false);
          advance();
        },
      });
    });
  };

  const squish = () => {
    playEffect('squish');
    const count = squishCount + 1;
    setSquishCount(count);
    if (count < SQUISHES_NEEDED) return;
    const longTube = longTubeRef.current;
    if (longTube === null) throw new Error('Tummy Trip: long tube is not mounted yet.');
    squeeze.load(longTube);
    setLook('mush');
    setCamera(TUMMY_CAMERA);
    busyFor(ZOOM_MS, advance);
  };

  const pullMush = (scenePoint: Point) => {
    const move = squeeze.pull(toBodyPoint(scenePoint, camera));
    if (move.toIndex === move.fromIndex) return;
    if (Math.floor(move.toIndex / SQUISH_SOUND_EVERY) > Math.floor(move.fromIndex / SQUISH_SOUND_EVERY)) {
      playEffect('squish');
    }
    if (SPARKLES.some((sparkle) => hasPassed(move, sparkleIndex(sparkle.atProgress)))) playEffect('sparkle');
    if (hasPassed(move, squeeze.lastIndex)) {
      setLook('plop');
      playEffect('pop');
      busyFor(600, advance);
    }
  };
  const dragSurface = useDrag({ onDragStart: pullMush, onDragMove: pullMush });

  const sayHi = () => {
    playEffect('pop');
    setIsPlopExcited(true);
    busyFor(1600, () => {
      setCamera(WIDE_CAMERA);
      busyFor(ZOOM_MS, advance);
    });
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
    setIsPlopExcited(false);
    setIsPlopInToilet(false);
    setCamera(WIDE_CAMERA);
    traveller.setPoint(MOUTH);
    squeeze.reset();
    restart();
  };

  const isStep = (id: TummyStepId) => !isFinished && !isBusy && step.id === id;
  const plopSpot = isPlopInToilet ? { x: TOILET_SPOT.x - 20, y: TOILET_SPOT.y - 50 } : PLOP_IN_BODY;
  const lump = squeeze.samples[squeeze.lumpIndex];

  return (
    <SceneFrame
      line={currentLine}
      background="#ffeedd"
      onHome={onHome}
      overlay={isFinished && <FinishOverlay gameId="tummy" onPlayAgain={playAgain} onHome={onHome} />}
    >
      <g
        style={{
          transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
          transition: `transform ${ZOOM_MS}ms ease-in-out`,
        }}
      >
        <BodyArt foodPipeRef={foodPipeRef} longTubeRef={longTubeRef} />
        <TapTarget onTap={squish} isActive={isStep('squish')}>
          <g key={squishCount} className={squishCount > 0 ? 'squish' : undefined}>
            <Stomach />
          </g>
        </TapTarget>

        {look === 'food' && chosenFood !== null && (
          <At x={traveller.point.x} y={traveller.point.y} scale={FOOD_SCALE - squishCount * FOOD_SHRINK_PER_SQUISH}>
            <g className="no-touch">
              <Food kind={chosenFood} />
            </g>
          </At>
        )}

        {look === 'mush' && lump !== undefined && (
          <At x={lump.x} y={lump.y}>
            <g className="no-touch">
              <TubeBulge radius={LONG_TUBE_WIDTH / 2 + 8} />
              <g className={isStep('squeeze') ? 'breathe' : undefined}>
                <circle
                  r={LUMP_RADIUS}
                  fill={mixColor(colors.plopLight, colors.plop, squeeze.progress)}
                  stroke={colors.ink}
                  strokeWidth={5}
                />
              </g>
            </g>
          </At>
        )}

        <Head isMouthOpen={isMouthOpen} />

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

        {(step.id === 'squeeze' || step.id === 'meetPlop') &&
          SPARKLES.map((sparkle) => {
            const index = sparkleIndex(sparkle.atProgress);
            const from = squeeze.samples[index];
            if (from === undefined) return null;
            const isCollected = squeeze.lumpIndex >= index;
            const spot = isCollected ? sparkle.to : from;
            return (
              <g
                key={sparkle.atProgress}
                className="smooth no-touch"
                style={{ opacity: isCollected ? 0 : 1, transitionDelay: isCollected ? '0.5s' : '0s' }}
              >
                <Mover x={spot.x} y={spot.y} scale={isCollected ? 0.6 : 0.7} durationMs={900}>
                  <Sparkle />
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
          <Mover x={plopSpot.x} y={plopSpot.y} scale={isPlopInToilet ? 0.55 : PLOP_SCALE} durationMs={1200}>
            <TapTarget onTap={sayHi} isActive={isStep('meetPlop')}>
              <circle r={110} fill="transparent" />
              <g className={isPlopExcited ? 'wiggle' : 'pop-in'}>
                <Plop mood={isPlopExcited ? 'excited' : 'happy'} />
              </g>
            </TapTarget>
          </Mover>
        )}
      </g>

      {isStep('squeeze') && <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="transparent" {...dragSurface} />}
    </SceneFrame>
  );
}
