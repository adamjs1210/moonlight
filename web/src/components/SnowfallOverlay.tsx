import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  phase: number;
  opacity: number;
}

const FLAKE_COUNT = 52;

export function SnowfallOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createFlake = (randomY: boolean): Snowflake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      radius: 1.2 + Math.random() * 2.6,
      speedY: 0.35 + Math.random() * 0.65,
      speedX: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.5,
    });

    resize();
    const flakes: Snowflake[] = Array.from({ length: FLAKE_COUNT }, () =>
      createFlake(true)
    );

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];
        flake.phase += 0.012;
        flake.y += flake.speedY;
        flake.x += flake.speedX + Math.sin(flake.phase) * 0.25;

        if (flake.y > height + 10) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (flake.x > width + 10) flake.x = -10;
        if (flake.x < -10) flake.x = width + 10;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(241, 245, 249, ${flake.opacity})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
