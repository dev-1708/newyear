# Happy New Year 2027 — A Personal Greeting Experience

A luxurious, responsive, interactive New Year 2027 digital greeting card built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, and a custom **HTML5 Canvas** fireworks & starfield engine.

## Features

- **Cinematic Opening Screen**: `"GOODBYE 2026, HELLO 2027"` with animated gold shimmer typography and `"✨ Open Your New Year Wish"` reveal button.
- **Canvas Fireworks & Floating Golden Particles**: Smooth 60fps Canvas fireworks bursts (plus tap/click-anywhere bursts) and twinkling starfield with floating golden bokeh.
- **URL Personalization**: Share `?to=Rahul` to greet `"Dear Rahul and Family ❤️"`, or default to `"Dear Friends and Family ❤️"`. Includes an in-page Personalized Link Builder.
- **Live 2027 Countdown / Celebration Clock**: Counts down to midnight on Jan 1, 2027, then automatically transitions into a live **2027 Celebration Clock** (`Day X of 365`).
- **Festive Web Audio Chimes**: Self-contained Web Audio API chime synthesizer with no autoplay and an accessible mute/unmute toggle.
- **One-Tap Sharing**: Native Web Share API (`navigator.share`), prefilled WhatsApp sharing, and Copy Greeting button.
- **Accessible & Mobile-First**: Respects `prefers-reduced-motion`, semantic HTML, touch-friendly controls, and SEO/Open Graph metadata.

## Local Installation

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

## Personalizing Greeting URLs

Append `?to=Name` to your deployed URL:

```text
https://your-site.vercel.app/?to=Rahul
```

## Deploying to Vercel

### Option 1: Vercel Dashboard (GitHub / GitLab / Bitbucket)

1. Push this project to a Git repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Vercel automatically detects **Vite**:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. `vercel.json` is already included for clean routing.

### Option 2: Vercel CLI

```bash
# Install Vercel CLI globally (if not already installed)
npm i -g vercel

# Deploy from the project root
vercel

# Deploy to production
vercel --prod
```
