import { useEffect, useRef, useState, useCallback } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Royalty-free ambient New Year background music player synthesized directly
 * via the Web Audio API (no external MP3 downloads, zero copyright issues,
 * instant playback, works offline and on Hostinger).
 *
 * Sound palette: warm soft felt-piano chords + delicate twinkling celesta chimes
 * in a peaceful, uplifting New Year progression (Fmaj7 -> G6 -> Em7 -> Am7).
 */
const CHORD_PROGRESSION = [
  // Fmaj7: F3, A3, C4, E4 + gentle upper chimes
  { pad: [174.61, 220.0, 261.63, 329.63], chimes: [523.25, 659.25, 783.99] },
  // G6: G3, B3, D4, E4
  { pad: [196.0, 246.94, 293.66, 329.63], chimes: [587.33, 783.99, 987.77] },
  // Em7: E3, G3, B3, D4
  { pad: [164.81, 196.0, 246.94, 293.66], chimes: [659.25, 783.99, 1046.5] },
  // Am9: A3, C4, E4, B4
  { pad: [220.0, 261.63, 329.63, 493.88], chimes: [523.25, 659.25, 880.0] }
];

const BAR_DURATION_MS = 4600;
const MASTER_VOLUME = 0.22;

export function NewYearMusicPlayer() {
  const prefersReduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const timerRef = useRef(null);
  const barIndexRef = useRef(0);

  const stopEngine = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.5);
      } catch {
        // Ignore if context already closed
      }
      setTimeout(() => {
        if (!timerRef.current && audioCtxRef.current) {
          audioCtxRef.current.suspend().catch(() => {});
        }
      }, 550);
    }
    setPlaying(false);
  }, []);

  const scheduleBar = useCallback((ctx, destination) => {
    const chord = CHORD_PROGRESSION[barIndexRef.current % CHORD_PROGRESSION.length];
    barIndexRef.current += 1;
    const now = ctx.currentTime;
    const barSec = BAR_DURATION_MS / 1000;

    // 1. Warm ambient pad voices (soft low-passed triangle/sine blend)
    chord.pad.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, now);

      const peak = i === 0 ? 0.14 : 0.085;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 1.15);
      gain.gain.setValueAtTime(peak * 0.85, now + barSec - 1.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + barSec + 0.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(destination);

      osc.start(now);
      osc.stop(now + barSec + 0.7);
    });

    // 2. Delicate sparkling New Year chime notes staggered softly across the bar
    chord.chimes.forEach((freq, i) => {
      const startAt = now + 0.45 + i * 1.25;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, startAt);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, startAt);

      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(0.06, startAt + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.4);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(destination);

      osc.start(startAt);
      overtone.start(startAt);
      osc.stop(startAt + 2.5);
      overtone.stop(startAt + 2.5);
    });
  }, []);

  const startEngine = useCallback(async () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }

    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(MASTER_VOLUME, now + 0.9);

    scheduleBar(ctx, master);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
        scheduleBar(audioCtxRef.current, masterGainRef.current);
      }
    }, BAR_DURATION_MS);

    setPlaying(true);
  }, [scheduleBar]);

  const toggleMusic = useCallback(() => {
    if (playing) {
      stopEngine();
    } else {
      startEngine().catch(() => setPlaying(false));
    }
  }, [playing, startEngine, stopEngine]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  return (
    <motion.button
      type="button"
      onClick={toggleMusic}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      aria-label={playing ? 'Mute New Year background music' : 'Play New Year background music'}
      aria-pressed={playing}
      className="fixed bottom-3 right-3 z-30 inline-flex h-10 w-10 items-center justify-center border border-np-charcoal bg-white/95 text-xs font-bold uppercase tracking-[0.12em] text-np-black shadow-paper backdrop-blur-sm transition-colors duration-200 hover:bg-np-black hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-np-yellow sm:bottom-6 sm:left-6 sm:right-auto sm:h-auto sm:w-auto sm:gap-2.5 sm:px-3.5 sm:py-2.5"
    >
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-np-yellow sm:inset-y-0 sm:left-0 sm:right-auto sm:h-full sm:w-[3px]" aria-hidden="true" />
      {playing ? (
        <>
          <Volume2 className="h-4 w-4 text-np-yellow-deep sm:h-3.5 sm:w-3.5" />
          <span className="hidden sm:inline">Music On</span>
          <span className="hidden h-3 items-end gap-[2px] sm:inline-flex" aria-hidden="true">
            <span className="np-eq-bar h-full w-[2px] bg-np-yellow" />
            <span className="np-eq-bar np-eq-bar-2 h-full w-[2px] bg-np-yellow" />
            <span className="np-eq-bar np-eq-bar-3 h-full w-[2px] bg-np-yellow" />
          </span>
        </>
      ) : (
        <>
          <VolumeX className="h-4 w-4 opacity-80 sm:h-3.5 sm:w-3.5" />
          <span className="hidden sm:inline">Play Music</span>
        </>
      )}
    </motion.button>
  );
}
