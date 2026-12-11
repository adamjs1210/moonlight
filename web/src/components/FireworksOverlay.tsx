import { useEffect, useRef } from "react";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hue: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hue: number;
  saturation: number;
  lightness: number;
  alpha: number;
  decay: number;
  size: number;
}

const PALETTE_HUES = [45, 38, 195, 155, 330, 275];

export function FireworksOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastLaunch = 0;
    let nextDelay = 600;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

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

    const launchRocket = () => {
      const startX = width * (0.15 + Math.random() * 0.7);
      const targetY = height * (0.12 + Math.random() * 0.42);
      const hue = PALETTE_HUES[Math.floor(Math.random() * PALETTE_HUES.length)];
      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(7.5 + Math.random() * 3.5),
        targetY,
        hue,
      });
    };

    const explode = (rocket: Rocket) => {
      const count = 42 + Math.floor(Math.random() * 24);
      const secondaryHue =
        PALETTE_HUES[Math.floor(Math.random() * PALETTE_HUES.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 1.4 + Math.random() * 4.2;
        const useGold = Math.random() < 0.35;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          hue: useGold ? 45 : Math.random() < 0.25 ? secondaryHue : rocket.hue,
          saturation: useGold ? 95 : 90,
          lightness: 65 + Math.random() * 20,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: 1.5 + Math.random() * 1.8,
        });
      }
    };

    resize();
    launchRocket();

    const tick = (now: number) => {
      // Fade previous frame cleanly without darkening the underlying dashboard
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      if (now - lastLaunch > nextDelay && rockets.length < 4) {
        launchRocket();
        lastLaunch = now;
        nextDelay = 1100 + Math.random() * 1400;
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${r.hue}, 95%, 78%, 0.95)`;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.055;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        // Subtle twinkle near the end of each spark's life
        const twinkle = s.alpha < 0.45 && Math.random() < 0.2 ? 0.35 : 1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, ${s.saturation}%, ${s.lightness}%, ${s.alpha * twinkle})`;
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
