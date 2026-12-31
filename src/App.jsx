import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import CelebrationClock from './components/CelebrationClock';
import ClosingSection from './components/ClosingSection';
import FireworksCanvas from './components/FireworksCanvas';
import GreetingCard from './components/GreetingCard';
import HappinessCheck from './components/HappinessCheck';
import MusicToggle from './components/MusicToggle';
import OpeningScreen from './components/OpeningScreen';
import ShareActions from './components/ShareActions';
import StarfieldParticles from './components/StarfieldParticles';
import { useFestiveAudio } from './hooks/useFestiveAudio';
import { useReducedMotionPreference } from './hooks/useReducedMotionPreference';
import { getRecipientFromUrl } from './utils/personalization';

export default function App() {
  const [stage, setStage] = useState('opening'); // 'opening' | 'greeting' | 'exited'
  const fireworksRef = useRef(null);
  const pageContainerRef = useRef(null);
  const lastSparkTimeRef = useRef(0);
  const reducedMotion = useReducedMotionPreference();
  const { isPlaying, startAudio, stopAudio, toggleAudio, playChimeBurst, playFireworkSound } =
    useFestiveAudio();

  const recipientName = useMemo(() => getRecipientFromUrl(), []);

  const handleOpenWish = () => {
    setStage('greeting');
    startAudio();
    fireworksRef.current?.launchBurst(7);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleLaunchFireworks = () => {
    fireworksRef.current?.launchBurst(5);
    playChimeBurst();
  };

  const handleYesExit = () => {
    fireworksRef.current?.launchBurst(8);
    playChimeBurst();
    setStage('exited');
    stopAudio();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleBackgroundClick = (event) => {
    if (stage !== 'greeting') return;
    const interactive = event.target.closest('button, a, input, label, textarea');
    if (interactive) return;
    fireworksRef.current?.launchAt(event.clientX, event.clientY);
    playFireworkSound();
  };

  const handlePointerMove = (event) => {
    if (reducedMotion) return;
    const now = performance.now();
    if (now - lastSparkTimeRef.current < 32) return;
    lastSparkTimeRef.current = now;
    fireworksRef.current?.spawnCursorSpark(event.clientX, event.clientY);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        onClick={handleBackgroundClick}
        onPointerMove={handlePointerMove}
        className="luxury-bg firework-cursor relative min-h-[100dvh] w-full overflow-x-hidden text-[#faf6ee]"
      >
        {/* Dynamic drifting ambient orbs to accentuate glassmorphism */}
        <div
          aria-hidden="true"
          className="glass-orb pointer-events-none fixed -left-24 top-16 z-0 h-80 w-80 rounded-full bg-[#d4af37]/12 blur-[110px] sm:h-[420px] sm:w-[420px]"
        />
        <div
          aria-hidden="true"
          className="glass-orb-delayed pointer-events-none fixed -right-24 bottom-12 z-0 h-96 w-96 rounded-full bg-[#243b82]/28 blur-[120px] sm:h-[500px] sm:w-[500px]"
        />

        {/* Background ambient stars & floating golden particles */}
        <StarfieldParticles reducedMotion={reducedMotion} />

        {/* Canvas Fireworks layer */}
        <FireworksCanvas
          ref={fireworksRef}
          autoLaunch={stage === 'greeting'}
          reducedMotion={reducedMotion}
        />

        {/* Visible Music Toggle (no autoplay; starts only on user interaction) */}
        <MusicToggle isPlaying={isPlaying} onToggle={toggleAudio} />

        <AnimatePresence mode="wait">
          {stage === 'opening' && (
            <OpeningScreen
              key="opening"
              recipientName={recipientName}
              onOpen={handleOpenWish}
              reducedMotion={reducedMotion}
            />
          )}

          {stage === 'greeting' && (
            <motion.main
              ref={pageContainerRef}
              key="greeting-main"
              initial={{ opacity: 0, y: reducedMotion ? 0 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.96 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col items-center gap-10 px-4 pb-10 pt-20 sm:gap-12 sm:px-6 sm:pt-24"
            >
              <CelebrationClock />

              <GreetingCard
                recipientName={recipientName}
                reducedMotion={reducedMotion}
              />

              <ShareActions
                recipientName={recipientName}
                onLaunchFireworks={handleLaunchFireworks}
              />

              <ClosingSection reducedMotion={reducedMotion} />

              <HappinessCheck
                containerRef={pageContainerRef}
                onYesExit={handleYesExit}
                reducedMotion={reducedMotion}
              />
            </motion.main>
          )}

          {stage === 'exited' && (
            <motion.section
              key="exited-screen"
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.6 }}
              aria-label="Farewell 2027"
              className="relative z-20 flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 text-center"
            >
              <div className="glass-card mx-auto max-w-lg rounded-3xl px-8 py-12">
                <p className="text-4xl" aria-hidden="true">
                  🎆
                </p>
                <h2 className="font-display gold-shimmer-text mt-4 text-3xl font-bold tracking-[0.1em] sm:text-4xl">
                  STAY HAPPY IN 2027!
                </h2>
                <p className="mt-4 font-serif text-xl italic text-[#f7e7ce]/90">
                  Wishing you endless joy, peace, and prosperity all year long.
                </p>
                <p className="mt-3 text-sm text-[#fde08d]/85">
                  — Gurudev S Hiremath, lots of love ❤️
                </p>
                <a
                  href="https://gurudevshiremath.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs tracking-wider text-[#fde08d]/75 underline underline-offset-4 transition-colors hover:text-[#fde08d]"
                >
                  https://gurudevshiremath.vercel.app/
                </a>
                <button
                  type="button"
                  onClick={() => setStage('greeting')}
                  className="glass-pill mt-8 inline-flex min-h-[44px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-medium text-[#fde08d] transition-colors hover:border-[#fde08d]/60 hover:bg-[#d4af37]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d]"
                >
                  Return to Greeting
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
