export const ROLE_IDS = ['cocina', 'servicio', 'caja', 'limpieza', 'administracion'] as const;
export type RoleId = (typeof ROLE_IDS)[number];
export type SceneId = 'fachada' | 'salon' | 'cocina' | 'caja' | 'limpieza' | 'administracion';
export type CompetencyId = 'comunicacion' | 'equipo' | 'higiene' | 'atencion' | 'resolucion';
export type LevelId = 1 | 2 | 3 | 4 | 5;
export type Stars = 1 | 2 | 3;

export interface Role { id: RoleId; label: string; positions: number; avatar: string; scene: Exclude<SceneId, 'fachada'> }
export interface Level { id: LevelId; title: string; missionIds: string[] }
export interface Badge { id: CompetencyId; title: string; asset: string; unlockRule: string }

interface StepBase { role: RoleId; prompt: string; feedback: string }
export interface ChoiceStep extends StepBase { type: 'choice'; options: string[]; correctIndex: number }
export interface OrderStep extends StepBase { type: 'order'; options: string[]; correctOrder: number[] }
export interface MatchStep extends StepBase { type: 'match'; items: string[]; targets: string[]; correctPairs: [number, number][] }
export interface DetectTarget { id: string; label: string; x: number; y: number; asset: string }
export interface DetectStep extends StepBase { type: 'detect'; targets: DetectTarget[]; correctIds: string[] }
export type MissionStep = ChoiceStep | OrderStep | MatchStep | DetectStep;

export interface Mission {
  id: string;
  level: LevelId;
  title: string;
  description: string;
  scene: Exclude<SceneId, 'fachada'>;
  competency: CompetencyId;
  xp: number;
  steps: MissionStep[];
  asset: string | null;
}

export type StepAnswer =
  | { type: 'choice'; selectedIndex: number }
  | { type: 'order'; order: number[] }
  | { type: 'match'; pairs: [number, number][] }
  | { type: 'detect'; selectedIds: string[] };

export interface StoredProgress {
  version: 1;
  selectedRole: RoleId | null;
  completedMissionIds: string[];
  bestStars: Record<string, Stars>;
  activeMissionId: string | null;
  sound: { muted: boolean; volume: number };
  xp: number;
  unlockedLevel: LevelId;
  badgeIds: CompetencyId[];
}

export type ProgressInput = Partial<StoredProgress> | unknown;
