import { useEffect, useState } from "react";

/**
 * Whether the device has a real hover-capable fine pointer.
 * Used to switch between hover-expand (desktop) and tap-toggle (touch).
 */
export function useHoverable(): boolean {
  const [hoverable, setHoverable] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setHoverable(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return hoverable;
}

/**
 * Locks page scroll without layout shift.
 * The fixed-body technique works on iOS; combined with
 * `scrollbar-gutter: stable` on <html> the reserved gutter
 * keeps the layout perfectly still.
 */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const body = document.body;
    const scrollY = window.scrollY;
    body.classList.add("scroll-locked");
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.insetInline = "0";
    body.style.width = "100%";
    return () => {
      body.classList.remove("scroll-locked");
      body.style.position = "";
      body.style.top = "";
      body.style.insetInline = "";
      body.style.width = "";
      window.scrollTo({ top: scrollY, behavior: "instant" as ScrollBehavior });
    };
  }, [active]);
}

/**
 * Closes an open surface when the user tries to scroll away from it:
 * mouse wheel, finger swipe, or the Escape key.
 */
export function useDismissOnScroll(onClose: () => void, active: boolean, wheelOnly = false) {
  useEffect(() => {
    if (!active) return;
    let touchStartY: number | null = null;
    let touchStartX: number | null = null;

    const handleWheel = () => onClose();
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? null;
      touchStartX = e.touches[0]?.clientX ?? null;
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartY === null) return;
      const y = e.touches[0]?.clientY ?? 0;
      const x = e.touches[0]?.clientX ?? 0;
      const dy = Math.abs(y - (touchStartY ?? 0));
      const dx = Math.abs(x - (touchStartX ?? 0));
      if (dy > 12 || dx > 12) onClose();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("keydown", handleKey);
    if (!wheelOnly) {
      window.addEventListener("touchstart", handleTouchStart, { passive: true });
      window.addEventListener("touchmove", handleTouchMove, { passive: true });
    }
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKey);
      if (!wheelOnly) {
        window.removeEventListener("touchstart", handleTouchStart);
        window.removeEventListener("touchmove", handleTouchMove);
      }
    };
  }, [onClose, active, wheelOnly]);
}
