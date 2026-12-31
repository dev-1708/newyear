import { motion } from 'framer-motion';

/**
 * Closing celebratory footer message.
 */
export default function ClosingSection({ reducedMotion }) {
  return (
    <motion.footer
      initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: reducedMotion ? 0.15 : 0.7 }}
      className="mx-auto mt-6 max-w-2xl pb-12 pt-4 text-center"
    >
      <p className="font-serif text-xl italic leading-relaxed text-[#f7e7ce]/90 sm:text-2xl">
        &ldquo;Here&apos;s to 365 new opportunities, beautiful memories and endless
        happiness!&rdquo;
      </p>
      <p className="font-display gold-gradient-text mt-4 text-xl font-bold tracking-[0.12em] sm:text-2xl">
        HAPPY NEW YEAR 2027! 🎆
      </p>
    </motion.footer>
  );
}
