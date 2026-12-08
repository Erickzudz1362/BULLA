import type { Badge, CompetencyId, Level, LevelId, Mission, MissionStep, ProgressInput, Stars, StepAnswer, StoredProgress } from './types';

export const DEFAULT_PROGRESS: StoredProgress = Object.freeze({
  version: 1,
  selectedRole: null,
  completedMissionIds: [],
  bestStars: {},
  activeMissionId: null,
  sound: { muted: false, volume: 0.7 },
  xp: 0,
  unlockedLevel: 1,
  badgeIds: [],
});

export const starsForErrors = (errors: number): Stars => errors <= 0 ? 3 : errors <= 2 ? 2 : 1;
export const satisfactionForErrors = (errors: number) => Math.max(0, 100 - Math.max(0, errors) * 5);

const sameSequence = (a: number[], b: number[]) => a.length === b.length && a.every((value, index) => value === b[index]);
const pairKey = ([left, right]: [number, number]) => `${left}:${right}`;

export const isAnswerCorrect = (step: MissionStep, answer: StepAnswer): boolean => {
  if (step.type !== answer.type) return false;
  if (step.type === 'choice') return answer.type === 'choice' && answer.selectedIndex === step.correctIndex;
  if (step.type === 'order') return answer.type === 'order' && sameSequence(answer.order, step.correctOrder);
  if (step.type === 'match') {
    if (answer.type !== 'match' || answer.pairs.length !== step.correctPairs.length) return false;
    const received = new Set(answer.pairs.map(pairKey));
    return received.size === step.correctPairs.length && step.correctPairs.every((pair) => received.has(pairKey(pair)));
  }
  if (answer.type !== 'detect' || answer.selectedIds.length !== step.correctIds.length) return false;
  const received = new Set(answer.selectedIds);
  return received.size === step.correctIds.length && step.correctIds.every((id) => received.has(id));
};

const asRecord = (value: unknown): Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {};

export const deriveProgress = (state: ProgressInput, missions: Mission[], levels: Level[], badges: Badge[]): StoredProgress => {
  const raw = asRecord(state);
  const known = new Set(missions.map((mission) => mission.id));
  const completedMissionIds = Array.isArray(raw.completedMissionIds) ? [...new Set(raw.completedMissionIds.filter((id): id is string => typeof id === 'string' && known.has(id)))] : [];
  const completed = new Set(completedMissionIds);
  const rawStars = asRecord(raw.bestStars);
  const bestStars: Record<string, Stars> = {};
  for (const id of completedMissionIds) if (rawStars[id] === 1 || rawStars[id] === 2 || rawStars[id] === 3) bestStars[id] = rawStars[id] as Stars;
  let unlockedLevel: LevelId = 1;
  const orderedLevels = [...levels].sort((a, b) => a.id - b.id);
  for (let index = 0; index < orderedLevels.length - 1; index += 1) {
    const current = orderedLevels[index];
    const next = orderedLevels[index + 1];
    if (!current || !next || !current.missionIds.every((id) => completed.has(id))) break;
    unlockedLevel = next.id;
  }
  const badgeIds = badges.filter((badge) => {
    const required = missions.filter((mission) => mission.competency === badge.id);
    return required.length > 0 && required.every((mission) => completed.has(mission.id));
  }).map((badge) => badge.id);
  const sound = asRecord(raw.sound);
  const rawVolume = typeof sound.volume === 'number' && Number.isFinite(sound.volume) ? sound.volume : DEFAULT_PROGRESS.sound.volume;
  const selectedRole = ['cocina', 'servicio', 'caja', 'limpieza', 'administracion'].includes(String(raw.selectedRole)) ? raw.selectedRole as StoredProgress['selectedRole'] : null;
  const activeMissionId = typeof raw.activeMissionId === 'string' && known.has(raw.activeMissionId) && !completed.has(raw.activeMissionId) ? raw.activeMissionId : null;
  return {
    version: 1,
    selectedRole,
    completedMissionIds,
    bestStars,
    activeMissionId,
    sound: { muted: typeof sound.muted === 'boolean' ? sound.muted : false, volume: Math.min(1, Math.max(0, rawVolume)) },
    xp: missions.reduce((total, mission) => total + (completed.has(mission.id) ? mission.xp : 0), 0),
    unlockedLevel,
    badgeIds,
  };
};

/** Awards a mission once and only improves its best star result on repeats. */
export const completeMission = (state: StoredProgress, missionId: string, stars: Stars, missions: Mission[]): StoredProgress => {
  const mission = missions.find((item) => item.id === missionId);
  if (!mission) return state;
  const completedMissionIds = state.completedMissionIds.includes(missionId) ? state.completedMissionIds : [...state.completedMissionIds, missionId];
  const bestStars = { ...state.bestStars, [missionId]: Math.max(state.bestStars[missionId] ?? 0, stars) as Stars };
  const completed = new Set(completedMissionIds);
  return {
    ...state,
    completedMissionIds,
    bestStars,
    activeMissionId: null,
    xp: missions.reduce((total, item) => total + (completed.has(item.id) ? item.xp : 0), 0),
  };
};

export const badgeMissions = (competency: CompetencyId, missions: Mission[]) => missions.filter((mission) => mission.competency === competency).map((mission) => mission.id);
