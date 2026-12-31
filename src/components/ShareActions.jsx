import { useState } from 'react';
import { Check, Copy, MessageCircle, Share2, Sparkles, UserPlus } from 'lucide-react';
import { buildGreetingText, buildShareUrl } from '../utils/personalization';

/**
 * Interactive sharing, personalization, and fireworks trigger bar.
 */
export default function ShareActions({ recipientName, onLaunchFireworks }) {
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState('');
  const [customName, setCustomName] = useState(recipientName || '');
  const [showPersonalize, setShowPersonalize] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const activeName = customName.trim() || recipientName;
  const shareUrl = buildShareUrl(activeName);
  const greetingText = buildGreetingText(activeName, shareUrl);

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Happy New Year 2027 🎆',
          text: greetingText,
          url: shareUrl,
        });
        setShareFeedback('Shared!');
        window.setTimeout(() => setShareFeedback(''), 2500);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    // Graceful fallback when Web Share API is unavailable (e.g. desktop browsers)
    await handleCopyGreeting();
  };

  const handleCopyGreeting = async () => {
    try {
      await navigator.clipboard.writeText(greetingText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setShareFeedback('Unable to copy automatically.');
      window.setTimeout(() => setShareFeedback(''), 2500);
    }
  };

  const handleCopyPersonalLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore clipboard errors silently
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(greetingText)}`;

  return (
    <section aria-label="Share and Personalize Greeting" className="mx-auto w-full max-w-3xl">
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-[#fde08d]/50 bg-gradient-to-r from-[#b88924] via-[#d4af37] to-[#c99b2e] px-6 py-3 text-sm font-semibold text-[#040714] shadow-[0_8px_28px_rgba(212,175,55,0.28)] transition-all duration-200 hover:brightness-110 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d]"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>{shareFeedback || 'Share Greeting'}</span>
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-pill inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-medium text-[#faf6ee] transition-all duration-200 hover:border-[#25D366]/60 hover:bg-[#25D366]/15 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d]"
        >
          <MessageCircle className="h-4 w-4 text-[#4ade80]" aria-hidden="true" />
          <span>Share on WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handleCopyGreeting}
          className="glass-pill inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-medium text-[#faf6ee] transition-all duration-200 hover:border-[#fde08d]/60 hover:bg-[#131d44]/80 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#4ade80]" aria-hidden="true" />
              <span className="text-[#4ade80]">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#fde08d]" aria-hidden="true" />
              <span>Copy Greeting</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onLaunchFireworks}
          className="glass-pill inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[#fde08d] transition-all duration-200 hover:border-[#fde08d]/65 hover:bg-[#d4af37]/15 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d]"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Launch Fireworks</span>
        </button>
      </div>

      {/* Personalize link builder */}
      <div className="mt-6 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setShowPersonalize((prev) => !prev)}
          aria-expanded={showPersonalize}
          className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium tracking-wider text-[#f7e7ce]/75 underline-offset-4 transition-colors hover:text-[#fde08d] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d] rounded-md px-2"
        >
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {showPersonalize
              ? 'Hide Personalized Link Builder'
              : 'Create a Personalized Link for Someone Special'}
          </span>
        </button>

        {showPersonalize && (
          <div className="glass-card mt-4 w-full max-w-xl rounded-2xl p-4 sm:p-5">
            <label
              htmlFor="recipient-name-input"
              className="block text-left text-xs font-medium uppercase tracking-[0.16em] text-[#fde08d]/90"
            >
              Recipient Name (e.g. Rahul)
            </label>
            <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
              <input
                id="recipient-name-input"
                type="text"
                maxLength={48}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Enter name (e.g. Rahul)"
                className="min-h-[44px] flex-1 rounded-xl border border-[#d4af37]/30 bg-[#050814]/80 px-4 py-2 text-sm text-[#faf6ee] placeholder-[#f7e7ce]/40 focus:border-[#fde08d] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyPersonalLink}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#fde08d]/45 bg-[#d4af37]/20 px-4 py-2 text-sm font-medium text-[#fde08d] transition-colors hover:bg-[#d4af37]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fde08d]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4 text-[#4ade80]" aria-hidden="true" />
                    <span className="text-[#4ade80]">Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Personal Link</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-2.5 truncate text-left text-xs text-[#f7e7ce]/60">
              Preview URL: <span className="text-[#fde08d]/85">{shareUrl}</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
