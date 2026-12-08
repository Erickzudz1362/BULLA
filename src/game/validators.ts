import type { DetectTarget, Mission, MissionStep } from './types';

const roles = new Set(['cocina', 'servicio', 'caja', 'limpieza', 'administracion']);
const scenes = new Set(['salon', 'cocina', 'caja', 'limpieza', 'administracion']);
const competencies = new Set(['comunicacion', 'equipo', 'higiene', 'atencion', 'resolucion']);
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string' && value.length > 0;
const texts = (value: unknown): value is string[] => Array.isArray(value) && value.every(text);
const integer = (value: unknown): value is number => Number.isInteger(value);
const base = (value: Record<string, unknown>) => roles.has(String(value.role)) && text(value.prompt) && text(value.feedback);
const target = (value: unknown): value is DetectTarget => record(value) && text(value.id) && text(value.label) && typeof value.x === 'number' && value.x >= 0 && value.x <= 100 && typeof value.y === 'number' && value.y >= 0 && value.y <= 100 && text(value.asset);

export const isMissionStep = (value: unknown): value is MissionStep => {
  if (!record(value) || !base(value)) return false;
  if (value.type === 'choice') {
    const options = value.options;
    return texts(options) && options.length > 1 && integer(value.correctIndex) && value.correctIndex >= 0 && value.correctIndex < options.length;
  }
  if (value.type === 'order') {
    const options = value.options;
    const order = value.correctOrder;
    return texts(options) && Array.isArray(order) && order.length === options.length && order.every((index) => integer(index) && index >= 0 && index < options.length) && new Set(order).size === options.length;
  }
  if (value.type === 'match') {
    const items = value.items;
    const targets = value.targets;
    const pairs = value.correctPairs;
    if (!texts(items) || !texts(targets) || !Array.isArray(pairs) || pairs.length !== items.length) return false;
    return pairs.every((pair) => Array.isArray(pair) && pair.length === 2 && integer(pair[0]) && integer(pair[1]) && pair[0] >= 0 && pair[0] < items.length && pair[1] >= 0 && pair[1] < targets.length) && new Set(pairs.map((pair) => pair[0])).size === items.length;
  }
  if (value.type === 'detect') {
    if (!Array.isArray(value.targets) || !value.targets.every(target) || !texts(value.correctIds)) return false;
    const ids = new Set(value.targets.map((item) => item.id));
    return ids.size === value.targets.length && value.correctIds.length > 0 && new Set(value.correctIds).size === value.correctIds.length && value.correctIds.every((id) => ids.has(id));
  }
  return false;
};

export const isMission = (value: unknown): value is Mission => record(value) && text(value.id) && /^M\d{2}$/.test(value.id) && integer(value.level) && value.level >= 1 && value.level <= 5 && text(value.title) && text(value.description) && scenes.has(String(value.scene)) && competencies.has(String(value.competency)) && integer(value.xp) && value.xp > 0 && Array.isArray(value.steps) && value.steps.length > 0 && value.steps.every(isMissionStep) && (value.asset === null || text(value.asset));

/** Returns every schema problem; an empty array means the mission catalog is usable. */
export const validateMissionData = (missions: unknown): string[] => {
  if (!Array.isArray(missions)) return ['El catálogo de misiones no es una lista.'];
  const errors = missions.flatMap((mission, index) => isMission(mission) ? [] : [`Misión inválida en la posición ${index}.`]);
  const ids = missions.filter(isMission).map((mission) => mission.id);
  if (new Set(ids).size !== ids.length) errors.push('Hay IDs de misión duplicados.');
  return errors;
};
