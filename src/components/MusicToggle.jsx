import { Volume2, VolumeX } from 'lucide-react';

/**
 * Floating accessible audio control for toggling festive background chimes.
 */
export default function MusicToggle({ isPlaying, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? 'Mute festive background music' : 'Play festive background music'}
      aria-pressed={isPlaying}
      className="glass-pill group fixed right-4 top-4 z-40 flex min-h-[44px] items-center gap-2.5 rounded-full px-4 py-2 text-xs font-medium tracking-wide text-[#f7e7ce] shadow-lg transition-all duration-300 hover:border-[#fde08d]/60 hover:bg-[#121a3c]/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d] sm:right-6 sm:top-6 sm:text-sm"
    >
      {isPlaying ? (
        <>
          <Volume2 className="h-4 w-4 text-[#fde08d] transition-transform duration-300 group-hover:scale-110" />
          <span className="hidden sm:inline">Music On</span>
          <span className="flex items-end gap-0.5" aria-hidden="true">
            <span className="h-2.5 w-0.5 animate-pulse rounded-full bg-[#fde08d]" />
            <span className="h-3.5 w-0.5 animate-pulse rounded-full bg-[#d4af37] [animation-delay:150ms]" />
            <span className="h-2 w-0.5 animate-pulse rounded-full bg-[#fde08d] [animation-delay:300ms]" />
          </span>
        </>
      ) : (
        <>
          <VolumeX className="h-4 w-4 text-[#f7e7ce]/70 transition-transform duration-300 group-hover:scale-110 group-hover:text-[#fde08d]" />
          <span className="hidden sm:inline">Music Off</span>
        </>
      )}
    </button>
  );
}
