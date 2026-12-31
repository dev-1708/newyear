import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Gentle, self-contained festive Web Audio synthesizer.
 * Requires explicit user interaction (no autoplay) and degrades gracefully.
 */
export function useFestiveAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const loopTimerRef = useRef(null);
  const stepRef = useRef(0);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterGainRef.current = master;
    }

    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }

    return ctxRef.current;
  }, []);

  const playBellNote = useCallback((freq, duration = 1.8, volume = 0.12, delay = 0) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.22, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    noteGain.connect(master);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }, []);

  const scheduleMelody = useCallback(() => {
    // Warm, celebratory pentatonic / Auld Lang Syne inspired chime progression in F major / D minor
    const melody = [
      349.23, 440.0, 523.25, 659.25,
      587.33, 523.25, 440.0, 523.25,
      392.0, 440.0, 523.25, 698.46,
      659.25, 587.33, 523.25, 440.0,
    ];

    const bass = [174.61, 130.81, 146.83, 196.0];

    const tick = () => {
      const idx = stepRef.current % melody.length;
      playBellNote(melody[idx], 2.2, 0.14);

      if (idx % 4 === 0) {
        const bassFreq = bass[(idx / 4) % bass.length];
        playBellNote(bassFreq, 3.4, 0.09);
      }

      stepRef.current += 1;
    };

    tick();
    loopTimerRef.current = window.setInterval(tick, 900);
  }, [playBellNote]);

  const startAudio = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || !masterGainRef.current) return;

    if (loopTimerRef.current) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }

    const now = ctx.currentTime;
    masterGainRef.current.gain.cancelScheduledValues(now);
    masterGainRef.current.gain.setValueAtTime(Math.max(masterGainRef.current.gain.value, 0.0001), now);
    masterGainRef.current.gain.exponentialRampToValueAtTime(0.35, now + 0.8);

    setIsPlaying(true);
    scheduleMelody();
  }, [ensureContext, scheduleMelody]);

  const stopAudio = useCallback(() => {
    if (loopTimerRef.current) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    }

    setIsPlaying(false);
  }, []);

  const toggleAudio = useCallback(() => {
    if (isPlaying) {
      stopAudio();
    } else {
      startAudio();
    }
  }, [isPlaying, startAudio, stopAudio]);

  const playChimeBurst = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || !masterGainRef.current) return;
    if (!isPlaying) return;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      playBellNote(freq, 1.5, 0.1, i * 0.07);
    });
  }, [ensureContext, isPlaying, playBellNote]);

  useEffect(() => {
    return () => {
      if (loopTimerRef.current) {
        window.clearInterval(loopTimerRef.current);
      }
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return {
    isPlaying,
    startAudio,
    stopAudio,
    toggleAudio,
    playChimeBurst,
  };
}
