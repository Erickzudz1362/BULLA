import badgesData from '../data/badges.json';
import levelsData from '../data/levels.json';
import missionsData from '../data/missions.json';
import { DEFAULT_PROGRESS, deriveProgress } from './engine';
import type { Badge, Level, Mission, StoredProgress } from './types';

export const STORAGE_KEY = 'bulla-en-vivo-v1';
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
const data = { missions: missionsData as unknown as Mission[], levels: levelsData as unknown as Level[], badges: badgesData as unknown as Badge[] };
const getBrowserStorage = (): StorageLike | null => {
  try { return typeof window === 'undefined' ? null : window.localStorage; } catch { return null; }
};

export const loadProgress = (storage: StorageLike | null = getBrowserStorage()): StoredProgress => {
  if (!storage) return { ...DEFAULT_PROGRESS, sound: { ...DEFAULT_PROGRESS.sound } };
  try {
    const value = storage.getItem(STORAGE_KEY);
    return value ? deriveProgress(JSON.parse(value) as unknown, data.missions, data.levels, data.badges) : { ...DEFAULT_PROGRESS, sound: { ...DEFAULT_PROGRESS.sound } };
  } catch { return { ...DEFAULT_PROGRESS, sound: { ...DEFAULT_PROGRESS.sound } }; }
};

export const saveProgress = (progress: StoredProgress, storage: StorageLike | null = getBrowserStorage()): boolean => {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY, JSON.stringify(deriveProgress(progress, data.missions, data.levels, data.badges))); return true; } catch { return false; }
};

export const resetProgress = (storage: StorageLike | null = getBrowserStorage()): boolean => {
  if (!storage) return false;
  try { storage.removeItem(STORAGE_KEY); return true; } catch { return false; }
};
