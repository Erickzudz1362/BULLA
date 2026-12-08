import { describe, expect, it } from 'vitest';
import missionsJson from '../data/missions.json';
import levelsJson from '../data/levels.json';
import badgesJson from '../data/badges.json';
import { DEFAULT_PROGRESS, completeMission, deriveProgress, isAnswerCorrect, satisfactionForErrors, starsForErrors } from './engine';
import type { Badge, Level, Mission } from './types';

const missions = missionsJson as unknown as Mission[];
const levels = levelsJson as unknown as Level[];
const badges = badgesJson as unknown as Badge[];

describe('actividades', () => {
  it('cubre una respuesta correcta e incorrecta de cada tipo', () => {
    const step = (id: string) => missions.find((mission) => mission.id === id)!.steps[0]!;
    expect(isAnswerCorrect(step('M04'), { type: 'choice', selectedIndex: 1 })).toBe(true);
    expect(isAnswerCorrect(step('M04'), { type: 'choice', selectedIndex: 0 })).toBe(false);
    expect(isAnswerCorrect(step('M02'), { type: 'order', order: [1, 3, 0, 2] })).toBe(true);
    expect(isAnswerCorrect(step('M02'), { type: 'order', order: [0, 1, 2, 3] })).toBe(false);
    expect(isAnswerCorrect(step('M01'), { type: 'match', pairs: [[2, 2], [0, 0], [1, 1]] })).toBe(true);
    expect(isAnswerCorrect(step('M01'), { type: 'match', pairs: [[0, 1], [1, 0], [2, 2]] })).toBe(false);
    expect(isAnswerCorrect(step('M03'), { type: 'detect', selectedIds: ['b', 'a'] })).toBe(true);
    expect(isAnswerCorrect(step('M03'), { type: 'detect', selectedIds: ['a', 'c'] })).toBe(false);
  });

  it('calcula estrellas y satisfacción', () => {
    expect([0, 1, 2, 3].map(starsForErrors)).toEqual([3, 2, 2, 1]);
    expect(satisfactionForErrors(1)).toBe(95);
    expect(satisfactionForErrors(30)).toBe(0);
  });
});

describe('progreso derivado', () => {
  it('mantiene nivel 2 bloqueado hasta completar nivel 1', () => {
    expect(deriveProgress(DEFAULT_PROGRESS, missions, levels, badges).unlockedLevel).toBe(1);
    const completed = deriveProgress({ completedMissionIds: ['M01', 'M02', 'M03'] }, missions, levels, badges);
    expect(completed.unlockedLevel).toBe(2);
    expect(completed.xp).toBe(375);
  });

  it('repetir mejora estrellas sin duplicar XP', () => {
    const first = completeMission(DEFAULT_PROGRESS, 'M04', 1, missions);
    const repeat = completeMission(first, 'M04', 3, missions);
    expect(first.xp).toBe(150);
    expect(repeat.xp).toBe(150);
    expect(repeat.bestStars.M04).toBe(3);
  });

  it('desbloquea la insignia solo al completar toda la competencia', () => {
    expect(deriveProgress({ completedMissionIds: ['M01', 'M04'] }, missions, levels, badges).badgeIds).not.toContain('comunicacion');
    expect(deriveProgress({ completedMissionIds: ['M01', 'M04', 'M08'] }, missions, levels, badges).badgeIds).toContain('comunicacion');
  });
});
