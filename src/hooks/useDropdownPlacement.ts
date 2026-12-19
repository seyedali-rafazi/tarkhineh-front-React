import { useCallback, useEffect, useState, type RefObject } from "react";

interface DropdownPlacement {
  openUpward: boolean;
  maxHeight: number;
}

export default function useDropdownPlacement(
  anchorRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
  preferredHeight = 320,
  topSafeOffset = 88
): DropdownPlacement {
  const [placement, setPlacement] = useState<DropdownPlacement>({
    openUpward: false,
    maxHeight: preferredHeight,
  });

  const compute = useCallback(() => {
    const el = anchorRef.current;
    if (!el || typeof window === "undefined") return;

    const rect = el.getBoundingClientRect();
    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - 16);
    const spaceAbove = Math.max(0, rect.top - topSafeOffset - 12);

    // Priority: bottom; flip to top only when bottom lacks room and top has more space
    const openUpward = spaceBelow < preferredHeight && spaceAbove > spaceBelow;
    const available = openUpward ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(160, Math.min(preferredHeight, Math.floor(available)));

    setPlacement({ openUpward, maxHeight });
  }, [anchorRef, preferredHeight, topSafeOffset]);

  useEffect(() => {
    if (!isOpen) return;
    compute();
    window.addEventListener("scroll", compute, { passive: true, capture: true });
    window.addEventListener("resize", compute, { passive: true });
    return () => {
      window.removeEventListener("scroll", compute, { capture: true });
      window.removeEventListener("resize", compute);
    };
  }, [isOpen, compute]);

  return placement;
}
