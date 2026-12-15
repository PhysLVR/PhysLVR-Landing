import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useApp } from "@/context/app-context";
import { useScrollLock } from "@/lib/hooks";
import { EASE_EXPO } from "@/components/motion-primitives";
import { Portal } from "@/components/portal";
import { withBase } from "@/lib/assets";

export interface GalleryModalItem {
  src: string;
  title?: string;
  subtitle?: string;
  alt?: string;
}

export function GalleryModal({
  items,
  initialIndex = 0,
  open,
  onClose,
  lockScroll = true,
}: {
  items: GalleryModalItem[];
  initialIndex?: number;
  open: boolean;
  onClose: () => void;
  lockScroll?: boolean;
}) {
  const { lang } = useApp();
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [zoomed, setZoomed] = useState(false);
  const backdropMouseDown = useRef(false);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  useScrollLock(open && lockScroll);

  useEffect(() => {
    if (open) {
      setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, items.length - 1)));
      setDirection(1);
      setZoomed(false);
    }
  }, [open, initialIndex, items.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (items.length > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const isRtl = lang === "fa";
        const goNextStep = isRtl ? e.key === "ArrowLeft" : e.key === "ArrowRight";
        setZoomed(false);
        setDirection(goNextStep ? 1 : -1);
        setIndex((prev) =>
          goNextStep ? (prev + 1) % items.length : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, items.length, lang, onClose]);

  const current = items[index] || items[0];
  const hasMultiple = items.length > 1;
  const visualDir = lang === "fa" ? -direction : direction;

  function goPrev() {
    setZoomed(false);
    setDirection(-1);
    setIndex((prev) => (prev - 1 + items.length) % items.length);
  }

  function goNext() {
    setZoomed(false);
    setDirection(1);
    setIndex((prev) => (prev + 1) % items.length);
  }

  function selectIndex(idx: number) {
    if (idx === index) return;
    setZoomed(false);
    setDirection(idx > index ? 1 : -1);
    setIndex(idx);
  }

  const slideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: dir * 36,
      scale: 0.97,
      filter: "blur(5px)",
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
      filter: "blur(0px)",
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: -dir * 36,
      scale: 0.97,
      filter: "blur(5px)",
    }),
  };

  return (
    <Portal>
      <AnimatePresence>
        {open && current && (
          <motion.div
            className="gallery-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
            onMouseDown={(e) => {
              backdropMouseDown.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
              if (backdropMouseDown.current && e.target === e.currentTarget) onClose();
              backdropMouseDown.current = false;
            }}
            role="dialog"
            aria-modal="true"
            aria-label={current.title || current.alt || "Gallery preview"}
          >
            <div className="gallery-modal-topbar" onClick={(e) => e.stopPropagation()}>
              <div className="gallery-modal-info">
                {hasMultiple && (
                  <span className="gallery-modal-counter">
                    {index + 1} / {items.length}
                  </span>
                )}
                {(current.title || current.subtitle) && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.src}
                      className="gallery-modal-titles"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: EASE_EXPO }}
                    >
                      {current.title && <span className="gallery-modal-title">{current.title}</span>}
                      {current.subtitle && (
                        <span className="gallery-modal-subtitle">{current.subtitle}</span>
                      )}
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              <div className="gallery-modal-actions">
                <button
                  type="button"
                  className="gallery-modal-btn"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? "Zoom out" : "Zoom in"}
                  title={lang === "fa" ? (zoomed ? "کوچک‌نمایی" : "بزرگ‌نمایی") : zoomed ? "Zoom out" : "Zoom in"}
                >
                  {zoomed ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
                </button>
                <button
                  type="button"
                  className="gallery-modal-btn"
                  onClick={onClose}
                  aria-label={lang === "fa" ? "بستن" : "Close"}
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <motion.div
              className={`gallery-modal-stage ${zoomed ? "is-zoomed" : ""}`}
              initial={{ opacity: 0, scale: 0.95, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
              transition={{ duration: 0.32, ease: EASE_EXPO }}
              onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
              }}
            >
              {hasMultiple && (
                <button
                  type="button"
                  className="gallery-modal-nav gallery-modal-nav-prev"
                  onClick={(e) => {
                    e.stopPropagation();
                    lang === "fa" ? goNext() : goPrev();
                  }}
                  aria-label="Previous"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              <AnimatePresence mode="popLayout" custom={visualDir} initial={false}>
                <motion.div
                  key={current.src}
                  custom={visualDir}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: EASE_EXPO }}
                  className="gallery-modal-slide"
                >
                  <motion.div
                    className={`gallery-modal-img-wrap ${zoomed ? "is-zoomed" : ""}`}
                    animate={zoomed ? { scale: 1.65 } : { scale: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.36, ease: EASE_EXPO }}
                    drag={zoomed}
                    dragMomentum={false}
                    dragElastic={0.12}
                    onPointerDown={(e) => {
                      pointerDownPos.current = { x: e.clientX, y: e.clientY };
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const start = pointerDownPos.current;
                      pointerDownPos.current = null;
                      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) {
                        return;
                      }
                      setZoomed((z) => !z);
                    }}
                  >
                    <img
                      src={withBase(current.src)}
                      alt={current.alt || current.title || "Gallery preview"}
                      draggable={false}
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {hasMultiple && (
                <button
                  type="button"
                  className="gallery-modal-nav gallery-modal-nav-next"
                  onClick={(e) => {
                    e.stopPropagation();
                    lang === "fa" ? goPrev() : goNext();
                  }}
                  aria-label="Next"
                >
                  <ChevronRight size={20} />
                </button>
              )}
            </motion.div>

            {hasMultiple && (
              <div className="gallery-modal-thumbs" onClick={(e) => e.stopPropagation()}>
                {items.map((item, idx) => (
                  <button
                    key={`${item.src}-${idx}`}
                    type="button"
                    className={`gallery-modal-thumb ${idx === index ? "active" : ""}`}
                    onClick={() => selectIndex(idx)}
                  >
                    <img src={withBase(item.src)} alt={item.alt || item.title || `Thumb ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Portal>
  );
}
