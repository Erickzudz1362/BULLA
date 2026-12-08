import { describe, expect, it } from 'vitest';
import missions from '../data/missions.json';
import { validateMissionData } from './validators';

describe('catálogo de misiones', () => {
  it('acepta las quince misiones preparadas', () => {
    expect(validateMissionData(missions)).toEqual([]);
  });

  it('rechaza un índice fuera de rango', () => {
    const invalid = structuredClone(missions);
    const step = invalid[3]?.steps[0];
    if (step && 'correctIndex' in step) step.correctIndex = 99;
    expect(validateMissionData(invalid)).not.toEqual([]);
  });
});
