import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const PALETTES = [
  ['#fde08d', '#d4af37', '#fff4d2'], // Champagne & Gold
  ['#f7e7ce', '#f59e0b', '#fef3c7'], // Warm Amber
  ['#e0e7ff', '#93c5fd', '#fde08d'], // Midnight Sapphire & Gold
  ['#fbcfe8', '#f472b6', '#fde08d'], // Rose Gold
  ['#ffffff', '#fde68a', '#d4af37'], // Pure Starlight
];

/**
 * Full-screen Canvas fireworks engine with imperative burst triggers.
 */
const FireworksCanvas = forwardRef(function FireworksCanvas(
  { autoLaunch = false, reducedMotion = false },
  ref
) {
  const canvasRef = useRef(null);
  const rocketsRef = useRef([]);
  const sparksRef = useRef([]);
  const autoLaunchRef = useRef(autoLaunch);

  useEffect(() => {
    autoLaunchRef.current = autoLaunch;
  }, [autoLaunch]);

  const spawnExplosion = (x, y, scale = 1) => {
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const count = Math.floor((isMobile ? 42 : 70) * scale);

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = (Math.random() * 4.2 + 1.4) * scale;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.014 + 0.012,
        size: Math.random() * 2.2 + 1.1,
        color: palette[Math.floor(Math.random() * palette.length)],
        twinkle: Math.random() > 0.65,
      });
    }
  };

  const launchRocket = (targetX, targetY) => {
    if (typeof window === 'undefined') return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const startX = targetX ?? width * (0.18 + Math.random() * 0.64);
    const destY = targetY ?? height * (0.14 + Math.random() * 0.34);

    rocketsRef.current.push({
      x: startX,
      y: height + 10,
      tx: startX + (Math.random() - 0.5) * 60,
      ty: destY,
      vy: -(Math.random() * 3.5 + 8.5),
      vx: (Math.random() - 0.5) * 1.4,
      color: '#fde08d',
      trail: [],
    });
  };

  useImperativeHandle(ref, () => ({
    launchBurst(count = 4) {
      if (reducedMotion) return;
      for (let i = 0; i < count; i += 1) {
        window.setTimeout(() => {
          launchRocket();
        }, i * 210);
      }
    },
    launchAt(x, y) {
      if (reducedMotion) return;
      spawnExplosion(x, y, 0.95);
    },
    spawnCursorSpark(x, y) {
      if (reducedMotion) return;
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const sparkCount = 3;
      for (let i = 0; i < sparkCount; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.8 + 0.4;
        sparksRef.current.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + 0.3,
          alpha: 0.95,
          decay: Math.random() * 0.025 + 0.025,
          size: Math.random() * 1.8 + 0.9,
          color: palette[Math.floor(Math.random() * palette.length)],
          twinkle: true,
        });
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let lastAutoTime = 0;

    const render = (time) => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      if (autoLaunchRef.current && time - lastAutoTime > 1750) {
        lastAutoTime = time;
        launchRocket();
      }

      // Update & draw rising rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i -= 1) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.12;

        ctx.beginPath();
        for (let t = 0; t < r.trail.length; t += 1) {
          const pt = r.trail[t];
          if (t === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = 'rgba(253, 224, 141, 0.65)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#fff7df';
        ctx.fill();

        if (r.y <= r.ty || r.vy >= -1.2) {
          spawnExplosion(r.x, r.y, 1);
          rocketsRef.current.splice(i, 1);
        }
      }

      // Update & draw explosion sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
        const s = sparksRef.current[i];
        s.vx *= 0.97;
        s.vy *= 0.97;
        s.vy += 0.055; // gravity
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle ? (Math.random() > 0.3 ? 1 : 0.4) : 1;
        ctx.globalAlpha = Math.max(0, s.alpha * flicker);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10"
    />
  );
});

export default FireworksCanvas;
