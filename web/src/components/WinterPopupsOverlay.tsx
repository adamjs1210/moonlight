import { RefObject, useEffect, useState } from "react";
import { WINTER_SPRITES } from "./WinterSprites";

const MIN_DELAY_MS = 10_000;
const MAX_DELAY_MS = 30_000;
const INITIAL_MIN_MS = 2_000;
const INITIAL_MAX_MS = 12_000;
const ACTIVE_MS = 8_000;

interface ActivePopup {
  key: number;
  spriteIndex: number;
  leftPx: number;
  topPx: number;
}

interface WinterPopupsOverlayProps {
  containerRef: RefObject<HTMLElement | null>;
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function WinterPopupsOverlay({ containerRef }: WinterPopupsOverlayProps) {
  const [popups, setPopups] = useState<Record<number, ActivePopup>>({});
  const [boxCount, setBoxCount] = useState(0);

  // Track how many <section> boxes exist inside <main>
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateCount = () => {
      const count = container.querySelectorAll("section").length;
      setBoxCount((prev) => (prev === count ? prev : count));
    };

    updateCount();

    const mutationObserver = new MutationObserver(updateCount);
    mutationObserver.observe(container, { childList: true, subtree: true });
    window.addEventListener("resize", updateCount);

    return () => {
      mutationObserver.disconnect();
      window.removeEventListener("resize", updateCount);
    };
  }, [containerRef]);

  // Run an independent 10-30s popup loop for each box
  useEffect(() => {
    if (boxCount === 0) return;

    let cancelled = false;
    let nextKey = 1;
    const timers = new Set<number>();
    const lastSpriteByBox: Record<number, number> = {};

    const scheduleBox = (boxIndex: number, delayMs: number) => {
      const waitTimer = window.setTimeout(() => {
        timers.delete(waitTimer);
        if (cancelled) return;

        const container = containerRef.current;
        const sections = container?.querySelectorAll("section");
        const target = sections?.[boxIndex];

        if (container && target) {
          const containerRect = container.getBoundingClientRect();
          const boxRect = target.getBoundingClientRect();

          if (boxRect.width > 0 && boxRect.height > 0) {
            let spriteIndex = Math.floor(Math.random() * WINTER_SPRITES.length);
            if (
              WINTER_SPRITES.length > 1 &&
              spriteIndex === lastSpriteByBox[boxIndex]
            ) {
              spriteIndex = (spriteIndex + 1) % WINTER_SPRITES.length;
            }
            lastSpriteByBox[boxIndex] = spriteIndex;

            const leftPx =
              boxRect.left -
              containerRect.left +
              boxRect.width * randomBetween(0.14, 0.86);
            const topPx = boxRect.top - containerRect.top - 34;

            setPopups((prev) => ({
              ...prev,
              [boxIndex]: {
                key: nextKey++,
                spriteIndex,
                leftPx,
                topPx,
              },
            }));
          }
        }

        const hideTimer = window.setTimeout(() => {
          timers.delete(hideTimer);
          if (cancelled) return;

          setPopups((prev) => {
            if (!(boxIndex in prev)) return prev;
            const next = { ...prev };
            delete next[boxIndex];
            return next;
          });

          scheduleBox(boxIndex, randomBetween(MIN_DELAY_MS, MAX_DELAY_MS));
        }, ACTIVE_MS);

        timers.add(hideTimer);
      }, delayMs);

      timers.add(waitTimer);
    };

    for (let i = 0; i < boxCount; i++) {
      scheduleBox(i, randomBetween(INITIAL_MIN_MS, INITIAL_MAX_MS));
    }

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      setPopups({});
    };
  }, [boxCount, containerRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-visible"
    >
      {Object.entries(popups).map(([boxIndex, popup]) => {
        const sprite = WINTER_SPRITES[popup.spriteIndex];
        if (!sprite) return null;

        return (
          <div
            key={`${boxIndex}-${popup.key}`}
            style={{ left: `${popup.leftPx}px`, top: `${popup.topPx}px` }}
            className="animate-winter-popup absolute select-none"
          >
            {sprite.render()}
          </div>
        );
      })}
    </div>
  );
}
