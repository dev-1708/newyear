import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const HOLD_DURATION_MS = 1100;

/**
 * Full-screen cinematic opening screen with glassmorphic framing and a Hold-to-Open button.
 */
export default function OpeningScreen({ recipientName, onOpen, reducedMotion }) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [releasedEarly, setReleasedEarly] = useState(false);

  const rafRef = useRef(null);
  const startTimeRef = useRef(0);
  const completedRef = useRef(false);

  const cancelHold = useCallback((markEarly = false) => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsHolding(false);
    if (!completedRef.current) {
      setHoldProgress(0);
      if (markEarly) {
        setReleasedEarly(true);
      }
    }
  }, []);

  const startHold = useCallback(() => {
    if (completedRef.current || rafRef.current) return;
    setReleasedEarly(false);
    setIsHolding(true);
    startTimeRef.current = performance.now();

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(12);
    }

    const tick = (now) => {
      const elapsed = now - startTimeRef.current;
      const duration = reducedMotion ? 450 : HOLD_DURATION_MS;
      const next = Math.min(1, elapsed / duration);
      setHoldProgress(next);

      if (next >= 1) {
        completedRef.current = true;
        rafRef.current = null;
        setIsHolding(false);
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([20, 30, 35]);
        }
        onOpen();
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [onOpen, reducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleKeyDown = (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (!e.repeat) {
        startHold();
      }
    }
  };

  const handleKeyUp = (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      cancelHold(true);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: reducedMotion ? 0 : 0.14,
        delayChildren: reducedMotion ? 0 : 0.08,
      },
    },
    exit: {
      opacity: 0,
      scale: reducedMotion ? 1 : 0.96,
      filter: reducedMotion ? 'none' : 'blur(8px)',
      transition: { duration: reducedMotion ? 0.15 : 0.65, ease: 'easeInOut' },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: reducedMotion ? 0 : 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reducedMotion ? 0.15 : 0.8, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const percent = Math.round(holdProgress * 100);

  return (
    <motion.section
      key="opening-screen"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-label="New Year 2027 Welcome Screen"
      className="relative z-20 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 py-10 text-center sm:px-6"
    >
      {/* Glassmorphic Hero Container */}
      <motion.div
        variants={itemVariants}
        className="glass-card relative mx-auto flex w-full max-w-3xl flex-col items-center overflow-hidden rounded-[2rem] px-6 py-12 sm:px-12 sm:py-16"
      >
        {/* Dynamic top specular highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-3/4 -translate-x-1/2 rounded-full bg-[#fde08d]/15 blur-3xl"
        />

        <motion.div
          variants={itemVariants}
          className="glass-pill mb-6 inline-flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-4 text-xs font-medium uppercase tracking-[0.22em] text-[#fde08d]/95 sm:mb-8 sm:text-sm"
        >
          <img
            src="/gurudev.jpg"
            alt="Gurudev S Hiremath"
            className="h-6 w-6 rounded-full border border-[#fde08d]/70 object-cover object-top"
          />
          <span>
            {recipientName
              ? `A Personal Wish for ${recipientName}`
              : 'A Personal New Year Greeting'}
          </span>
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="font-display text-3xl font-bold leading-tight tracking-[0.08em] sm:text-5xl md:text-6xl"
        >
          <span className="mb-3 block text-lg font-medium tracking-[0.24em] text-[#f7e7ce]/85 sm:text-2xl md:text-3xl">
            GOODBYE 2026,
          </span>
          <span className="gold-shimmer-text block drop-shadow-[0_6px_30px_rgba(212,175,55,0.3)]">
            HELLO 2027
          </span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="mt-6 max-w-xl font-serif text-xl italic leading-relaxed text-[#f7e7ce]/90 sm:mt-7 sm:text-2xl"
        >
          &ldquo;A new year. A new beginning. A thousand new possibilities.&rdquo;
        </motion.p>

        {/* Hold-to-Open Interactive Glass Button */}
        <motion.div variants={itemVariants} className="mt-10 flex flex-col items-center sm:mt-12">
          <motion.button
            type="button"
            onPointerDown={startHold}
            onPointerUp={() => cancelHold(true)}
            onPointerLeave={() => cancelHold(false)}
            onPointerCancel={() => cancelHold(false)}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onContextMenu={(e) => e.preventDefault()}
            animate={
              isHolding && !reducedMotion
                ? { scale: 1.03 + holdProgress * 0.04 }
                : { scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            aria-label="Hold to open your New Year 2027 wish"
            className="glass-pill group relative inline-flex min-h-[60px] min-w-[280px] select-none touch-none items-center justify-center overflow-hidden rounded-full border border-[#fde08d]/55 px-7 py-4 text-base font-semibold tracking-wide text-[#fff7df] shadow-[0_14px_44px_rgba(212,175,55,0.28)] transition-shadow duration-300 hover:border-[#fde08d]/80 hover:shadow-[0_16px_52px_rgba(253,224,141,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fff4d2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#040714] sm:min-w-[330px] sm:px-9 sm:text-lg"
          >
            {/* Liquid-gold progress fill */}
            <span
              aria-hidden="true"
              style={{ width: `${percent}%` }}
              className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#b88924] via-[#e2bd56] to-[#fde08d] transition-[width] duration-75 ease-linear"
            />

            {/* Subtle glass shimmer sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />

            <span
              className={`relative z-10 flex items-center gap-2.5 transition-colors duration-150 ${
                holdProgress > 0.45 ? 'text-[#050814]' : 'text-[#fff7df]'
              }`}
            >
              <span>
                {isHolding
                  ? `✨ Opening Wish... ${percent}%`
                  : '✨ Hold to Open Your New Year Wish'}
              </span>
            </span>
          </motion.button>

          <p className="mt-4 min-h-[20px] text-xs tracking-wider text-[#f7e7ce]/65 sm:text-sm">
            {releasedEarly
              ? 'Keep holding for a moment to unwrap your New Year wish ✨'
              : 'Press and hold (or hold Space/Enter) to launch fireworks'}
          </p>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
