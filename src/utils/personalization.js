/**
 * Extracts and sanitizes the recipient name from the URL query string (?to=Name).
 */
export function getRecipientFromUrl() {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const raw = params.get('to');
  if (!raw) return null;

  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 48);
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Formats the personalized salutation line.
 */
export function getSalutation(recipientName) {
  if (recipientName) {
    return `Dear ${recipientName} and Family ❤️`;
  }
  return 'Dear Friends and Family ❤️';
}

/**
 * Builds a shareable URL preserving or updating the ?to= parameter.
 */
export function buildShareUrl(recipientName) {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  const trimmed = recipientName?.trim();
  if (trimmed) {
    url.searchParams.set('to', trimmed);
  }
  return url.toString();
}

/**
 * Builds the full prewritten greeting text for clipboard copy, Web Share, and WhatsApp.
 */
export function buildGreetingText(recipientName, shareUrl) {
  const salutation = getSalutation(recipientName);
  const linkLine = shareUrl ? `\n\n✨ Open your personal greeting card:\n${shareUrl}` : '';

  return `${salutation}

HAPPY NEW YEAR 2027! 🎆

Sending warm wishes to you and your loved ones.

May this New Year bring endless happiness, good health, peace, success and prosperity to you and your family.

May your home always be filled with laughter, your hearts with love, and your lives with beautiful memories.

Here's to 365 new opportunities, beautiful memories and endless happiness!

With warm wishes and heartfelt regards.
Gurudev S Hiremath
lots of love ❤️${linkLine}`;
}
