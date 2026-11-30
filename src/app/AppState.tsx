import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { playSound, type SoundEffect } from '../shared/audio/sound';
import { FLUSH_VOLUME, loadSettings, saveSettings, type Settings } from './settings';
import { addSticker, loadStickerCounts, saveStickerCounts, type StickerCounts } from './progress';
import type { GameId } from './games';

interface AppState {
  settings: Settings;
  updateSettings: (changes: Partial<Settings>) => void;
  stickerCounts: StickerCounts;
  awardSticker: (gameId: GameId) => void;
  playEffect: (effect: SoundEffect) => void;
  playFlush: () => void;
}

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(loadSettings);
  const [stickerCounts, setStickerCounts] = useState(loadStickerCounts);

  const updateSettings = useCallback((changes: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...changes };
      saveSettings(next);
      return next;
    });
  }, []);

  const awardSticker = useCallback((gameId: GameId) => {
    setStickerCounts((current) => {
      const next = addSticker(current, gameId);
      saveStickerCounts(next);
      return next;
    });
  }, []);

  const playEffect = useCallback(
    (effect: SoundEffect) => playSound(effect, settings.effectsVolume),
    [settings.effectsVolume],
  );

  const playFlush = useCallback(() => playSound('whoosh', FLUSH_VOLUME[settings.flushSound]), [settings.flushSound]);

  const value = useMemo(
    () => ({ settings, updateSettings, stickerCounts, awardSticker, playEffect, playFlush }),
    [settings, updateSettings, stickerCounts, awardSticker, playEffect, playFlush],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppState {
  const state = useContext(AppStateContext);
  if (state === null) throw new Error('useAppState must be used inside AppStateProvider');
  return state;
}
