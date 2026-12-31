import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const PLAYFUL_HINTS = [
  'Nice try! 😄',
  'Oops, missed it! ✨',
  'Only happiness allowed in 2027! 🎆',
  'Almost had it! 😉',
  'Say Yes to 2027! 💛',
];

/**
 * Interactive "Are you happy?" section at the end of the page.
 * Clicking Yes exits to the farewell screen; hovering/tapping No moves it strictly inside the website bounds.
 */
export default function HappinessCheck({ containerRef, onYesExit, reducedMotion }) {
  const [noPos, setNoPos] = useState(null);
  const [dodgeCount, setDodgeCount] = useState(0);
  const noBtnRef = useRef(null);

  const moveNoButton = useCallback(() => {
    if (typeof window === 'undefined') return;

    const container = containerRef?.current;
    const containerWidth = container ? container.clientWidth : document.documentElement.clientWidth;
    const containerHeight = container ? container.clientHeight : document.documentElement.scrollHeight;

    const btnWidth = noBtnRef.current?.offsetWidth || 132;
    const btnHeight = noBtnRef.current?.offsetHeight || 50;
    const padding = 16;

    const minX = padding;
    const minY = padding;
    const maxX = Math.max(minX, containerWidth - btnWidth - padding);
    const maxY = Math.max(minY, containerHeight - btnHeight - padding);

    const nextX = Math.floor(minX + Math.random() * (maxX - minX));
    const nextY = Math.floor(minY + Math.random() * (maxY - minY));

    setNoPos({ x: nextX, y: nextY });
    setDodgeCount((c) => c + 1);
  }, [containerRef]);

  const hint =
    dodgeCount > 0
      ? PLAYFUL_HINTS[(dodgeCount - 1) % PLAYFUL_HINTS.length]
      : 'Your smile makes 2027 even brighter!';

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: reducedMotion ? 0 : 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: reducedMotion ? 0.15 : 0.7 }}
        aria-labelledby="happiness-question"
        className="glass-card mx-auto mb-12 w-full max-w-xl rounded-3xl px-6 py-8 text-center sm:px-10 sm:py-10"
      >
        <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#fde08d]/85">
          <Sparkles className="h-3.5 w-3.5 text-[#fde08d]" aria-hidden="true" />
          <span>One Last Question</span>
        </div>

        <h2
          id="happiness-question"
          className="font-display gold-gradient-text text-2xl font-bold tracking-[0.08em] sm:text-3xl"
        >
          Are you happy?
        </h2>

        <p className="mt-2 min-h-[24px] font-serif text-lg italic text-[#f7e7ce]/85">
          {hint}
        </p>

        <div className="mt-7 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={onYesExit}
            className="inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-full border border-[#fde08d]/60 bg-gradient-to-r from-[#b88924] via-[#e2bd56] to-[#c99b2e] px-7 py-3 text-base font-semibold text-[#040714] shadow-[0_10px_30px_rgba(212,175,55,0.34)] transition-transform duration-200 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fff4d2]"
          >
            Yes 😊
          </button>

          {!noPos && (
            <button
              ref={noBtnRef}
              type="button"
              onMouseEnter={moveNoButton}
              onPointerDown={(e) => {
                e.preventDefault();
                moveNoButton();
              }}
              onClick={(e) => {
                e.preventDefault();
                moveNoButton();
              }}
              className="glass-pill inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-full px-7 py-3 text-base font-medium text-[#faf6ee] transition-all duration-200 hover:border-[#fde08d]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d]"
            >
              No 😅
            </button>
          )}
        </div>
      </motion.section>

      {/* Escaping No button positioned strictly inside the website page */}
      {noPos && (
        <motion.button
          ref={noBtnRef}
          type="button"
          initial={false}
          animate={{ left: noPos.x, top: noPos.y }}
          transition={
            reducedMotion
              ? { duration: 0.05 }
              : { type: 'spring', stiffness: 420, damping: 26 }
          }
          onMouseEnter={moveNoButton}
          onPointerDown={(e) => {
            e.preventDefault();
            moveNoButton();
          }}
          onClick={(e) => {
            e.preventDefault();
            moveNoButton();
          }}
          style={{ position: 'absolute', zIndex: 50 }}
          className="glass-pill inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-full border border-[#fde08d]/50 px-7 py-3 text-base font-medium text-[#faf6ee] shadow-[0_12px_32px_rgba(0,0,0,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d]"
        >
          No 😅
        </motion.button>
      )}
    </>
  );
}
