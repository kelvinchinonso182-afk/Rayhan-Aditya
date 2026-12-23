import {useEffect, useRef} from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  driftPhase: number;
  driftAmp: number;
}

interface SnowfallCanvasProps {
  intensity?: 'subtle' | 'hero';
}

export function SnowfallCanvas({intensity = 'hero'}: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count =
      intensity === 'hero'
        ? Math.min(110, Math.max(48, Math.floor(width / 15)))
        : Math.min(60, Math.max(30, Math.floor(width / 24)));

    const flakes: Snowflake[] = Array.from({length: count}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.9 + Math.random() * 2.4,
      speedY: 0.35 + Math.random() * 0.95,
      speedX: -0.2 + Math.random() * 0.4,
      opacity: 0.22 + Math.random() * 0.62,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.25 + Math.random() * 0.55,
    }));

    const drawFrame = (time: number) => {
      context.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];

        if (!prefersReducedMotion) {
          flake.y += flake.speedY;
          flake.x += flake.speedX + Math.sin(time * 0.0007 + flake.driftPhase) * flake.driftAmp * 0.35;

          if (flake.y > height + 10) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 10) flake.x = -8;
          if (flake.x < -10) flake.x = width + 8;
        }

        const gradient = context.createRadialGradient(
          flake.x,
          flake.y,
          0,
          flake.x,
          flake.y,
          flake.radius * 2.1,
        );
        gradient.addColorStop(0, `rgba(240, 249, 255, ${flake.opacity})`);
        gradient.addColorStop(0.55, `rgba(186, 230, 253, ${flake.opacity * 0.55})`);
        gradient.addColorStop(1, 'rgba(186, 230, 253, 0)');

        context.beginPath();
        context.fillStyle = gradient;
        context.arc(flake.x, flake.y, flake.radius * 2.1, 0, Math.PI * 2);
        context.fill();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(0);
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
