import { describe, expect, it } from 'vitest';
import { DEFAULT_PROGRESS } from './engine';
import { loadProgress, resetProgress, saveProgress, STORAGE_KEY, type StorageLike } from './storage';

class MemoryStorage implements StorageLike {
  values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

describe('persistencia', () => {
  it('guarda, carga y recalcula el XP', () => {
    const storage = new MemoryStorage();
    expect(saveProgress({ ...DEFAULT_PROGRESS, completedMissionIds: ['M01'], xp: 9999 }, storage)).toBe(true);
    expect(loadProgress(storage).xp).toBe(125);
  });

  it('recupera defaults ante JSON corrupto y sanea estado inválido', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{no');
    expect(loadProgress(storage)).toEqual(DEFAULT_PROGRESS);
    storage.setItem(STORAGE_KEY, JSON.stringify({ completedMissionIds: ['M01', 'X'], sound: { muted: true, volume: 9 } }));
    expect(loadProgress(storage)).toMatchObject({ completedMissionIds: ['M01'], xp: 125, sound: { muted: true, volume: 1 } });
  });

  it('elimina el progreso', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{}');
    expect(resetProgress(storage)).toBe(true);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });
});
