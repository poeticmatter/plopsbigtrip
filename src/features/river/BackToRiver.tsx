import { useCallback, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Plop } from '../../shared/characters/Plop';
import { colors } from '../../shared/theme';
import { FinishOverlay } from '../../shared/ui/FinishOverlay';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { At, TapTarget } from '../../shared/ui/svgHelpers';
import { useLater } from '../../shared/useLater';
import { useStepSequence, type GameStep } from '../../shared/useStepSequence';
import { Critter, type CritterKind } from './critters';
import { FLOWER_BED, Flower, FlowerBed, Landscape, OutflowPipe, Ripple, VALVE_POSITION, ValveWheel } from './RiverArt';

type RiverStepId = 'open' | 'animals' | 'flowers' | 'goodbye';

const STEPS: readonly GameStep<RiverStepId>[] = [
  { id: 'open', line: 'Clean water goes back to the river. Turn the wheel to let it out!' },
  { id: 'animals', line: 'Clean water makes a happy home. Tap the ripples to see who lives here!' },
  { id: 'flowers', line: 'Plop is plant food now. Tap the flower bed!' },
  {
    id: 'goodbye',
    line: 'Thank you for helping Plop’s big trip! Every {poop} in the toilet starts a new trip. Tap Plop to wave bye-bye!',
  },
];

const MURKY_RIVER = '#a9c3c9';
const CRITTERS: readonly { kind: CritterKind; x: number; y: number }[] = [
  { kind: 'orangeFish', x: 540, y: 720 },
  { kind: 'purpleFish', x: 830, y: 800 },
  { kind: 'duck', x: 1110, y: 660 },
  { kind: 'frog', x: 1400, y: 770 },
];
const FLOWERS = [
  { dx: -160, color: colors.pink },
  { dx: -80, color: colors.purple },
  { dx: 0, color: colors.orange },
  { dx: 80, color: colors.pink },
  { dx: 160, color: colors.white },
];
const PLOP_ON_BANK = { x: 930, y: 470 };

export function BackToRiver({ onHome }: { onHome: () => void }) {
  const { awardSticker, playEffect } = useAppState();
  const onFinish = useCallback(() => awardSticker('river'), [awardSticker]);
  const { step, isFinished, currentLine, advance, restart } = useStepSequence(STEPS, onFinish);
  const later = useLater();

  const [isBusy, setIsBusy] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [foundCritters, setFoundCritters] = useState<CritterKind[]>([]);
  const [haveFlowersGrown, setHaveFlowersGrown] = useState(false);
  const [isWaving, setIsWaving] = useState(false);

  const busyFor = (durationMs: number, then: () => void) => {
    setIsBusy(true);
    later(() => {
      setIsBusy(false);
      then();
    }, durationMs);
  };

  const openValve = () => {
    playEffect('splash');
    setIsOpen(true);
    busyFor(2200, advance);
  };

  const findCritter = (kind: CritterKind) => {
    playEffect('pop');
    const found = [...foundCritters, kind];
    setFoundCritters(found);
    if (found.length >= CRITTERS.length) busyFor(1500, advance);
  };

  const growFlowers = () => {
    playEffect('sparkle');
    setHaveFlowersGrown(true);
    busyFor(2200, advance);
  };

  const waveBye = () => {
    playEffect('chime');
    setIsWaving(true);
    busyFor(2000, advance);
  };

  const playAgain = () => {
    setIsOpen(false);
    setFoundCritters([]);
    setHaveFlowersGrown(false);
    setIsWaving(false);
    restart();
  };

  const isStep = (id: RiverStepId) => !isFinished && !isBusy && step.id === id;

  return (
    <SceneFrame
      line={currentLine}
      background={colors.sky}
      onHome={onHome}
      overlay={isFinished && <FinishOverlay gameId="river" onPlayAgain={playAgain} onHome={onHome} />}
    >
      <Landscape riverColor={isOpen ? colors.water : MURKY_RIVER} />
      <OutflowPipe isOpen={isOpen} />
      <At x={VALVE_POSITION.x} y={VALVE_POSITION.y}>
        <TapTarget onTap={openValve} isActive={isStep('open')}>
          <circle r={80} fill="transparent" />
          <ValveWheel isOpen={isOpen} />
        </TapTarget>
      </At>

      {CRITTERS.map((critter, index) => {
        const isFound = foundCritters.includes(critter.kind);
        return (
          <At key={critter.kind} x={critter.x} y={critter.y}>
            {isFound ? (
              <g className="pop-in">
                <g className="bob" style={{ animationDelay: `${index * 0.5}s` }}>
                  <Critter kind={critter.kind} />
                </g>
              </g>
            ) : (
              <TapTarget onTap={() => findCritter(critter.kind)} isActive={isStep('animals')}>
                <ellipse rx={100} ry={50} fill="transparent" />
                <Ripple />
              </TapTarget>
            )}
          </At>
        );
      })}

      <TapTarget onTap={growFlowers} isActive={isStep('flowers')}>
        <FlowerBed />
      </TapTarget>
      {haveFlowersGrown &&
        FLOWERS.map((flower, index) => (
          <At key={flower.dx} x={FLOWER_BED.x + flower.dx} y={FLOWER_BED.y + 34}>
            <g className="pop-in no-touch" style={{ animationDelay: `${index * 0.2}s` }}>
              <Flower petalColor={flower.color} />
            </g>
          </At>
        ))}

      <At x={PLOP_ON_BANK.x} y={PLOP_ON_BANK.y} scale={0.45}>
        <TapTarget onTap={waveBye} isActive={isStep('goodbye')}>
          <circle r={130} fill="transparent" />
          <g className={isWaving ? 'wiggle' : undefined}>
            <Plop hasSprout mood={isWaving || haveFlowersGrown ? 'excited' : 'happy'} />
          </g>
        </TapTarget>
      </At>
    </SceneFrame>
  );
}
