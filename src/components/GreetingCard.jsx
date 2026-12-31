import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Heart, Sparkles } from 'lucide-react';
import { getSalutation } from '../utils/personalization';

/**
 * Centerpiece digital greeting card with animated 2027 typography, dynamic glass spotlight, and personalized salutation.
 */
export default function GreetingCard({ recipientName, reducedMotion }) {
  const salutation = getSalutation(recipientName);
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--spotlight-x', `${x}px`);
    cardRef.current.style.setProperty('--spotlight-y', `${y}px`);
    cardRef.current.style.setProperty('--spotlight-opacity', '1');
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--spotlight-opacity', '0');
  };

  const fadeUp = {
    hidden: { opacity: 0, y: reducedMotion ? 0 : 18 },
    visible: (delay = 0) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.15 : 0.75,
        delay: reducedMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  };

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial="hidden"
      animate="visible"
      aria-labelledby="greeting-heading"
      className="glass-card relative mx-auto w-full max-w-3xl overflow-hidden rounded-3xl px-6 py-10 sm:px-12 sm:py-14 md:px-16"
    >
      {/* Dynamic glassmorphic pointer spotlight */}
      <div
        aria-hidden="true"
        style={{
          opacity: 'var(--spotlight-opacity, 0)',
          background:
            'radial-gradient(420px circle at var(--spotlight-x, 50%) var(--spotlight-y, 50%), rgba(253, 224, 141, 0.12), transparent 60%)',
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />
      {/* Subtle luxury corner accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-4 h-8 w-8 border-l border-t border-[#fde08d]/40 rounded-tl-lg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-4 h-8 w-8 border-r border-t border-[#fde08d]/40 rounded-tr-lg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-8 w-8 border-b border-l border-[#fde08d]/40 rounded-bl-lg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 h-8 w-8 border-b border-r border-[#fde08d]/40 rounded-br-lg"
      />

      {/* Animated 2027 Display Typography */}
      <motion.div
        custom={0.05}
        variants={fadeUp}
        className="mb-6 flex flex-col items-center text-center"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.24em] text-[#fde08d]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Year Greeting</span>
        </div>

        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  textShadow: [
                    '0 0 24px rgba(212,175,55,0.22)',
                    '0 0 42px rgba(253,224,141,0.42)',
                    '0 0 24px rgba(212,175,55,0.22)',
                  ],
                }
          }
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="font-display gold-shimmer-text mt-4 text-6xl font-extrabold tracking-[0.14em] sm:text-7xl md:text-8xl"
        >
          2027
        </motion.div>
      </motion.div>

      {/* Personalized Salutation */}
      <motion.div
        custom={0.18}
        variants={fadeUp}
        className="mb-7 text-center"
      >
        <p className="font-serif text-2xl font-semibold text-[#fde08d] sm:text-3xl">
          {salutation}
        </p>
        <p className="mt-2 text-sm tracking-wide text-[#f7e7ce]/80 sm:text-base">
          Sending warm wishes to you and your loved ones.
        </p>
      </motion.div>

      {/* Ornamental Divider */}
      <motion.div
        custom={0.25}
        variants={fadeUp}
        aria-hidden="true"
        className="mx-auto mb-8 flex max-w-xs items-center gap-3"
      >
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d4af37]/60" />
        <Heart className="h-4 w-4 fill-[#d4af37]/60 text-[#fde08d]" />
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d4af37]/60" />
      </motion.div>

      {/* Main Greeting Message */}
      <motion.div custom={0.32} variants={fadeUp} className="text-center">
        <h1
          id="greeting-heading"
          className="font-display gold-gradient-text text-2xl font-bold tracking-[0.1em] sm:text-4xl md:text-[2.5rem]"
        >
          HAPPY NEW YEAR 2027!
        </h1>

        <div className="mt-7 space-y-5 text-base leading-relaxed text-[#faf6ee]/90 sm:text-lg sm:leading-8">
          <p>
            May this New Year bring endless happiness, good health, peace, success and
            prosperity to you and your family.
          </p>
          <p>
            May your home always be filled with laughter, your hearts with love, and your
            lives with beautiful memories.
          </p>
          <p>
            May every new day bring fresh opportunities, every challenge make you stronger,
            and every dream move one step closer to reality.
          </p>
          <p>
            Wishing you and your entire family a wonderful year filled with blessings,
            togetherness and countless reasons to smile.
          </p>
        </div>

        <p className="mt-8 font-serif text-xl font-semibold italic text-[#fde08d] sm:text-2xl">
          With warm wishes and heartfelt regards.
        </p>

        <div className="mt-7 flex flex-col items-center gap-2">
          <div className="relative mb-1">
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#d4af37]/60 via-[#fde08d]/40 to-[#d4af37]/60 blur-sm"
            />
            <img
              src="/gurudev.jpg"
              alt="Gurudev S Hiremath"
              loading="lazy"
              className="relative h-24 w-24 rounded-full border-2 border-[#fde08d]/70 object-cover object-top shadow-[0_8px_28px_rgba(212,175,55,0.32)] sm:h-28 sm:w-28"
            />
          </div>
          <p className="font-display gold-gradient-text text-lg font-semibold tracking-[0.12em] sm:text-xl">
            Gurudev S Hiremath
          </p>
          <p className="font-serif text-lg italic text-[#f7e7ce]/90 sm:text-xl">
            lots of love ❤️
          </p>
          <a
            href="https://gurudevshiremath.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-pill mt-2 inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium tracking-wider text-[#fde08d] transition-all duration-200 hover:border-[#fde08d]/70 hover:bg-[#d4af37]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d] sm:text-sm"
          >
            <span>gurudevshiremath.vercel.app</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </motion.div>
    </motion.article>
  );
}
