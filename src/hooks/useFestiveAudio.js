import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Self-contained Web Audio synthesizer for festive New Year music, celebration fanfare,
 * and firework pop/sparkle sound effects. Requires explicit user interaction (no autoplay).
 */
export function useFestiveAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const loopTimerRef = useRef(null);
  const stepRef = useRef(0);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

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

  const playBellNote = useCallback((freq, duration = 1.6, volume = 0.14, delay = 0) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);
    harmonicGain.gain.setValueAtTime(0.28, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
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

  const playFireworkSound = useCallback((delay = 0) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || !isPlayingRef.current) return;

    const now = ctx.currentTime + delay;

    // Warm sub-boom for the firework burst
    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(145, now);
    boomOsc.frequency.exponentialRampToValueAtTime(42, now + 0.35);

    boomGain.gain.setValueAtTime(0.0001, now);
    boomGain.gain.exponentialRampToValueAtTime(0.24, now + 0.02);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    boomOsc.connect(boomGain);
    boomGain.connect(master);
    boomOsc.start(now);
    boomOsc.stop(now + 0.45);

    // Filtered crackle/shimmer noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(1.1, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.16, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start(now);

    // High sparkle chimes
    const sparkleFreqs = [1046.5, 1318.5, 1567.98, 2093.0];
    const pick = sparkleFreqs[Math.floor(Math.random() * sparkleFreqs.length)];
    playBellNote(pick, 0.75, 0.08, delay + 0.04);
  }, [playBellNote]);

  const playCelebrationFanfare = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || !masterGainRef.current) return;

    // Uplifting celebratory C-major / F-major fanfare arpeggio + chord
    const fanfare = [
      { f: 523.25, d: 1.4, v: 0.16, t: 0 },
      { f: 659.25, d: 1.4, v: 0.16, t: 0.1 },
      { f: 783.99, d: 1.5, v: 0.17, t: 0.2 },
      { f: 1046.5, d: 2.2, v: 0.2, t: 0.32 },
      { f: 783.99, d: 1.8, v: 0.14, t: 0.48 },
      { f: 1046.5, d: 2.5, v: 0.22, t: 0.62 },
    ];

    fanfare.forEach((n) => playBellNote(n.f, n.d, n.v, n.t));
    playFireworkSound(0.05);
    playFireworkSound(0.32);
    playFireworkSound(0.65);
  }, [ensureContext, playBellNote, playFireworkSound]);

  const scheduleMelody = useCallback(() => {
    // Festive celebratory progression
    const melody = [
      523.25, 659.25, 783.99, 1046.5,
      880.0, 783.99, 659.25, 783.99,
      698.46, 783.99, 880.0, 1046.5,
      987.77, 880.0, 783.99, 659.25,
    ];

    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ];

    const tick = () => {
      const idx = stepRef.current % melody.length;
      playBellNote(melody[idx], 1.7, 0.15);

      if (idx % 4 === 0) {
        const chord = chords[(idx / 4) % chords.length];
        chord.forEach((freq) => playBellNote(freq, 2.8, 0.065));
      }

      stepRef.current += 1;
    };

    tick();
    loopTimerRef.current = window.setInterval(tick, 680);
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
    masterGainRef.current.gain.exponentialRampToValueAtTime(0.45, now + 0.5);

    isPlayingRef.current = true;
    setIsPlaying(true);
    playCelebrationFanfare();
    scheduleMelody();
  }, [ensureContext, playCelebrationFanfare, scheduleMelody]);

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

    isPlayingRef.current = false;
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
    if (!isPlayingRef.current) return;
    playCelebrationFanfare();
  }, [playCelebrationFanfare]);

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
    playFireworkSound,
  };
}
