import { useRef, useState, useEffect, useCallback } from "react";

/**
 * A single horizontal row that never wraps: it scrolls, and on desktop it can be dragged with the
 * mouse. Touch devices get native momentum scrolling, so no JS is involved there.
 *
 * Same interaction as ShopByCategory's category strip, pulled out so product rows can reuse it.
 *
 * Children are laid out with flex-nowrap; give each child its own width (for example
 * `basis-[44%] sm:basis-[31%] lg:basis-[23.5%] shrink-0`) so the number visible per screen is the
 * caller's decision.
 *
 * A drag that moves the row would otherwise fire a click on the card underneath, so after a real
 * drag the next click is swallowed in the capture phase.
 */
const DraggableRow = ({ children, className = "", gapClass = "gap-3 sm:gap-5" }) => {
  const scrollRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [canScroll, setCanScroll] = useState(false);

  // Only show the grab cursor when there is actually something to scroll to.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;

    const measure = () => setCanScroll(el.scrollWidth > el.clientWidth + 1);
    measure();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro) {
      ro.observe(el);
      if (el.firstElementChild) ro.observe(el.firstElementChild);
    }
    window.addEventListener("resize", measure);

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [children]);

  const onMouseDown = (e) => {
    const el = scrollRef.current;
    if (!el || !canScroll || e.button !== 0) return;
    dragRef.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onMouseMove = (e) => {
    const el = scrollRef.current;
    if (!dragRef.current.active || !el) return;
    e.preventDefault();
    const walk = e.pageX - el.offsetLeft - dragRef.current.startX;
    if (Math.abs(walk) > 5) dragRef.current.moved = true;
    el.scrollLeft = dragRef.current.scrollLeft - walk;
  };

  const stopDragging = useCallback(() => {
    dragRef.current.active = false;
  }, []);

  // Capture phase: runs before the card's own onClick, so a drag never opens a product.
  const onClickCapture = (e) => {
    if (!dragRef.current.moved) return;
    e.preventDefault();
    e.stopPropagation();
    dragRef.current.moved = false;
  };

  return (
    <div
      ref={scrollRef}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={stopDragging}
      onMouseLeave={stopDragging}
      onClickCapture={onClickCapture}
      className={`overflow-x-auto scrollbar-none overscroll-x-contain ${
        canScroll ? "cursor-grab active:cursor-grabbing select-none" : ""
      } ${className}`}
    >
      <div className={`flex flex-nowrap items-stretch ${gapClass}`}>{children}</div>
    </div>
  );
};

export default DraggableRow;
