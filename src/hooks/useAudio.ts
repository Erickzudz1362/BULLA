import { useCallback, useEffect, useRef } from 'react';

export type SoundName = 'click' | 'correcto' | 'error' | 'mensaje' | 'nivel' | 'alerta';

export function useAudio(muted: boolean, volume: number) {
  const cache = useRef<Partial<Record<SoundName, HTMLAudioElement>>>({});
  useEffect(() => {
    (Object.keys(cache.current) as SoundName[]).forEach(key => {
      const audio = cache.current[key];
      if (audio) { audio.muted = muted; audio.volume = volume; }
    });
  }, [muted, volume]);

  return useCallback((name: SoundName) => {
    if (muted) return;
    const audio = cache.current[name] ?? new Audio(`/assets/sounds/${name}.wav`);
    cache.current[name] = audio;
    audio.volume = volume;
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  }, [muted, volume]);
}
