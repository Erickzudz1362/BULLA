import { useEffect, useRef } from 'react';
import type { RoleId } from '../game/types';

const PATTERNS = [
  [60, 64, 67, 64, 62, 65, 69, 65],
  [57, 60, 64, 69, 64, 60, 67, 64],
  [62, 65, 69, 72, 69, 65, 64, 67],
  [55, 62, 58, 65, 60, 67, 62, 69],
  [60, 67, 64, 72, 69, 76, 72, 67],
] as const;

const ROLE_PATTERNS: Record<RoleId, readonly number[]> = {
  cocina: [48, 55, 60, 55, 52, 59, 62, 55],
  servicio: [60, 64, 67, 71, 67, 64, 69, 67],
  caja: [55, 62, 67, 62, 59, 64, 67, 71],
  limpieza: [57, 60, 64, 60, 62, 65, 69, 65],
  administracion: [52, 59, 64, 67, 64, 71, 69, 64],
};

const ROLE_WAVE: Record<RoleId, OscillatorType> = {
  cocina: 'triangle', servicio: 'sine', caja: 'square', limpieza: 'sine', administracion: 'triangle',
};

export function useLevelMusic(level: number, enabled: boolean, volume: number, role?: RoleId) {
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext;
    const context = new AudioContextClass();
    contextRef.current = context;
    const master = context.createGain();
    master.gain.value = Math.min(.055, Math.max(.012, volume * .05));
    master.connect(context.destination);
    const pattern = role ? ROLE_PATTERNS[role] : PATTERNS[Math.max(0, Math.min(4, level - 1))]!;

    const playLoop = () => {
      const start = context.currentTime + .05;
      pattern.forEach((midi, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = role ? ROLE_WAVE[role] : level >= 4 ? 'triangle' : 'sine';
        oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
        const noteStart = start + index * .42;
        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(1, noteStart + .035);
        gain.gain.exponentialRampToValueAtTime(.001, noteStart + .34);
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + .36);
      });
    };

    void context.resume().then(playLoop).catch(() => undefined);
    const interval = window.setInterval(playLoop, 3400);
    return () => {
      window.clearInterval(interval);
      void context.close().catch(() => undefined);
      contextRef.current = null;
    };
  }, [enabled, level, role, volume]);
}
