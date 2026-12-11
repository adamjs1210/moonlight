import { RefObject, useCallback, useEffect, useLayoutEffect, useState } from "react";

interface UseFitFontSizeOptions {
  minFontSize?: number;
  maxFontSize?: number;
  defaultFontSize?: number;
  deps?: unknown[];
}

/**
 * Dynamically finds the largest font size (in px) that allows `contentRef`
 * to fit inside `containerRef` without vertical overflow on sm+ screens.
 */
export function useFitFontSize(
  containerRef: RefObject<HTMLElement | null>,
  contentRef: RefObject<HTMLElement | null>,
  {
    minFontSize = 6,
    maxFontSize = 48,
    defaultFontSize = 14,
    deps = [],
  }: UseFitFontSizeOptions = {}
): number {
  const [fontSize, setFontSize] = useState(defaultFontSize);

  const recompute = useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    // On narrow mobile screens (< 640px) the grid stacks vertically with auto height,
    // so container.clientHeight is not bounded by the viewport.
    if (window.innerWidth < 640 || container.clientHeight === 0) {
      content.style.fontSize = `${defaultFontSize}px`;
      setFontSize(defaultFontSize);
      return;
    }

    const availableHeight = container.clientHeight;
    let low = minFontSize;
    let high = maxFontSize;
    let best = minFontSize;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      content.style.fontSize = `${mid}px`;

      if (content.scrollHeight <= availableHeight) {
        best = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    content.style.fontSize = `${best}px`;
    setFontSize(best);
  }, [containerRef, contentRef, minFontSize, maxFontSize, defaultFontSize]);

  useLayoutEffect(() => {
    recompute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recompute, ...deps]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      recompute();
    });
    observer.observe(container);
    window.addEventListener("resize", recompute);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", recompute);
    };
  }, [containerRef, recompute]);

  return fontSize;
}
