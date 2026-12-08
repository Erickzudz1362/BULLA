import type { CSSProperties } from 'react';
import type { RoleId, SceneId } from '../game/types';

const ROLE_INDEX: Record<RoleId, number> = {
  cocina: 0,
  servicio: 1,
  caja: 2,
  limpieza: 3,
  administracion: 4,
};

const DISH_POSITION = [
  ['0%', '0%'],
  ['50%', '0%'],
  ['100%', '0%'],
  ['0%', '100%'],
  ['50%', '100%'],
  ['100%', '100%'],
] as const;

export const DISH_NAMES = [
  'Silpancho cochabambino',
  'Pique macho',
  'Sopa de maní',
  'Salteña boliviana',
  'Chicharrón con mote',
  'Api morado con buñuelo',
] as const;

export function AvatarArt({ role, className = '' }: { role: RoleId; className?: string }) {
  const index = ROLE_INDEX[role];
  return <span
    className={`avatar-art ${className}`}
    role="img"
    aria-label={`Retrato de ${role}`}
    style={{ backgroundPosition: `${index * 25}% 18%` }}
  />;
}

export function DishArt({ index, className = '' }: { index: number; className?: string }) {
  const safeIndex = Math.max(0, Math.min(5, index));
  const [x, y] = DISH_POSITION[safeIndex]!;
  return <span
    className={`dish-art ${className}`}
    role="img"
    aria-label={DISH_NAMES[safeIndex]}
    style={{ backgroundPosition: `${x} ${y}` }}
  />;
}

const sceneStyle = (scene: Exclude<SceneId, 'fachada'>): CSSProperties => {
  if (scene === 'salon') return { backgroundImage: "url('/assets/generated/salon-hd.png')" };
  if (scene === 'cocina') return { backgroundImage: "url('/assets/generated/cocina-caja-hd.png')", backgroundSize: '200% 100%', backgroundPosition: 'left center' };
  if (scene === 'caja') return { backgroundImage: "url('/assets/generated/cocina-caja-hd.png')", backgroundSize: '200% 100%', backgroundPosition: 'right center' };
  if (scene === 'limpieza') return { backgroundImage: "url('/assets/generated/limpieza-admin-hd.png')", backgroundSize: '200% 100%', backgroundPosition: 'left center' };
  return { backgroundImage: "url('/assets/generated/limpieza-admin-hd.png')", backgroundSize: '200% 100%', backgroundPosition: 'right center' };
};

export function SceneArt({ scene, className = '' }: { scene: Exclude<SceneId, 'fachada'>; className?: string }) {
  return <div className={`scene-art ${className}`} role="img" aria-label={`Escenario de ${scene}`} style={sceneStyle(scene)} />;
}
