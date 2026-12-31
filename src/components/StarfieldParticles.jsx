import { useEffect, useRef } from 'react';

/**
 * Renders twinkling stars and floating golden dust particles on a lightweight Canvas.
 */
export default function StarfieldParticles({ reducedMotion = false }) {
  const canvasRef = useRef(null);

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

    const isMobile = width < 640;
    const starCount = isMobile ? 55 : 110;
    const dustCount = isMobile ? 22 : 42;

    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.4 + 0.35,
      alpha: Math.random() * 0.65 + 0.25,
      twinkleSpeed: Math.random() * 0.018 + 0.005,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.35,
    }));

    const dust = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 0.8,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(Math.random() * 0.28 + 0.08),
      alpha: Math.random() * 0.45 + 0.15,
      phase: Math.random() * Math.PI * 2,
    }));

    const drawFrame = (time) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const twinkle = reducedMotion
          ? 1
          : 0.55 + 0.45 * Math.sin(time * s.twinkleSpeed * 0.06 + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = s.warm
          ? `rgba(253, 224, 141, ${s.alpha * twinkle})`
          : `rgba(240, 245, 255, ${s.alpha * twinkle})`;
        ctx.fill();
      }

      for (let i = 0; i < dust.length; i += 1) {
        const p = dust[i];
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(time * 0.0008 + p.phase) * 0.12;
          p.y += p.vy;

          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.2);
        glow.addColorStop(0, `rgba(253, 224, 141, ${p.alpha})`);
        glow.addColorStop(0.5, `rgba(212, 175, 55, ${p.alpha * 0.35})`);
        glow.addColorStop(1, 'rgba(212, 175, 55, 0)');

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();
      }
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      const loop = (time) => {
        drawFrame(time);
        animationId = window.requestAnimationFrame(loop);
      };
      animationId = window.requestAnimationFrame(loop);
    }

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
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
