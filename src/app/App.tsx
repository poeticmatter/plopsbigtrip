import { useState } from 'react';
import { JourneyMap } from '../features/home/JourneyMap';
import { CleaningPlant } from '../features/plant/CleaningPlant';
import { PipeSlide } from '../features/pipes/PipeSlide';
import { ToiletTime } from '../features/toilet/ToiletTime';
import { TummyTrip } from '../features/tummy/TummyTrip';
import { AppStateProvider } from './AppState';
import type { GameId } from './games';

type Screen = { kind: 'home' } | { kind: 'game'; gameId: GameId } | { kind: 'stickers' } | { kind: 'grownUps' };

function GameScreen({ gameId, onHome }: { gameId: GameId; onHome: () => void }) {
  switch (gameId) {
    case 'tummy':
      return <TummyTrip onHome={onHome} />;
    case 'toilet':
      return <ToiletTime onHome={onHome} />;
    case 'pipes':
      return <PipeSlide onHome={onHome} />;
    case 'plant':
      return <CleaningPlant onHome={onHome} />;
    default:
      return <TummyTrip onHome={onHome} />;
  }
}

function CurrentScreen() {
  const [screen, setScreen] = useState<Screen>({ kind: 'home' });
  const goHome = () => setScreen({ kind: 'home' });

  switch (screen.kind) {
    case 'home':
      return (
        <JourneyMap
          onOpenGame={(gameId) => setScreen({ kind: 'game', gameId })}
          onOpenStickers={() => setScreen({ kind: 'stickers' })}
          onOpenGrownUps={() => setScreen({ kind: 'grownUps' })}
        />
      );
    case 'game':
      return <GameScreen key={screen.gameId} gameId={screen.gameId} onHome={goHome} />;
    case 'stickers':
    case 'grownUps':
      return <JourneyMap onOpenGame={() => goHome()} onOpenStickers={goHome} onOpenGrownUps={goHome} />;
  }
}

export function App() {
  return (
    <AppStateProvider>
      <CurrentScreen />
    </AppStateProvider>
  );
}
