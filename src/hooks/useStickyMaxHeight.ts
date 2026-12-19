import { useEffect, useState, type RefObject } from "react";

/**
 * Computes a sticky sidebar's exact max-height from its live top offset
 * relative to the viewport so the bottom of the filter list is ALWAYS
 * reachable by scrolling inside the sidebar — even at scrollY = 0.
 */
export default function useStickyMaxHeight(
  ref: RefObject<HTMLElement | null>,
  bottomGap = 16,
  minHeight = 220
): number | undefined {
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = ref.current;
      if (!el || typeof window === "undefined") return;
      // Only constrain on desktop where the sidebar is sticky
      if (window.innerWidth < 1024) {
        setMaxHeight(undefined);
        return;
      }
      const rect = el.getBoundingClientRect();
      const next = Math.max(
        minHeight,
        Math.floor(window.innerHeight - Math.max(rect.top, 0) - bottomGap)
      );
      setMaxHeight((prev) => (prev === next ? prev : next));
    };

    const schedule = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, bottomGap, minHeight]);

  return maxHeight;
}
