import { useCallback, useEffect, useRef, useState } from 'react';

const MELODY = [57, 64, 60, 67, 64, 69, 67, 64, 60, 62, 64, 57] as const;

const frequencyFor = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export function useLobbyMusic(enabled: boolean, volume: number) {
  const [playing, setPlaying] = useState(false);
  const startRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') { setPlaying(false); return; }
    let context: AudioContext | null = null;
    let loop: number | null = null;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;
      setPlaying(true);
      const AudioContextClass = window.AudioContext;
      context = new AudioContextClass();
      const audioContext = context;
      const master = audioContext.createGain();
      master.gain.value = Math.min(.075, Math.max(.014, volume * .065));
      master.connect(audioContext.destination);

      const playPhrase = () => {
        const phraseStart = audioContext.currentTime + .06;
        MELODY.forEach((midi, index) => {
          const startAt = phraseStart + index * .285;
          const string = audioContext.createOscillator();
          const stringGain = audioContext.createGain();
          string.type = index % 3 === 0 ? 'triangle' : 'sine';
          string.frequency.value = frequencyFor(midi + (index % 4 === 3 ? 12 : 0));
          string.detune.value = index % 2 ? 5 : -4;
          stringGain.gain.setValueAtTime(.001, startAt);
          stringGain.gain.exponentialRampToValueAtTime(.72, startAt + .012);
          stringGain.gain.exponentialRampToValueAtTime(.001, startAt + .24);
          string.connect(stringGain);
          stringGain.connect(master);
          string.start(startAt);
          string.stop(startAt + .26);

          if (index === 0 || index === 6) {
            const drum = audioContext.createOscillator();
            const drumGain = audioContext.createGain();
            drum.type = 'sine';
            drum.frequency.setValueAtTime(115, startAt);
            drum.frequency.exponentialRampToValueAtTime(52, startAt + .16);
            drumGain.gain.setValueAtTime(.42, startAt);
            drumGain.gain.exponentialRampToValueAtTime(.001, startAt + .2);
            drum.connect(drumGain);
            drumGain.connect(master);
            drum.start(startAt);
            drum.stop(startAt + .21);
          }
        });
      };

      void audioContext.resume().then(playPhrase).catch(() => undefined);
      loop = window.setInterval(playPhrase, 3420);
      document.removeEventListener('pointerdown', start);
      document.removeEventListener('keydown', start);
    };
    startRef.current = start;

    if (navigator.userActivation?.hasBeenActive) start();
    else {
      document.addEventListener('pointerdown', start, { once: true });
      document.addEventListener('keydown', start, { once: true });
    }

    return () => {
      document.removeEventListener('pointerdown', start);
      document.removeEventListener('keydown', start);
      if (loop !== null) window.clearInterval(loop);
      if (context) void context.close().catch(() => undefined);
      startRef.current = () => undefined;
    };
  }, [enabled, volume]);

  const start = useCallback(() => startRef.current(), []);
  return { playing, start };
}
