import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";
import { getPreloadedData } from "../utils/preloadedData";
import { categoryPath } from "../utils/collections";

const DEFAULT_PLACEHOLDER = "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=600&auto=format&fit=crop";

const ShopByCategory = () => {
  // Categories embedded in the prerendered home page: render them immediately (no skeleton
  // flash after the static page is swapped for the app), then refresh from the API.
  const [backendCategories, setBackendCategories] = useState(() => getPreloadedData()?.categories || []);
  const [loading, setLoading] = useState(() => !getPreloadedData()?.categories?.length);
  const [isPaused, setIsPaused] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const scrollRef = useRef(null);
  const trackRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const backendURL = import.meta.env.VITE_BACKEND_URL;

  // Fetch only actual categories from backend database
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${backendURL}/api/categories`);
        if (res.ok) {
          const data = await res.json();
          const catList = data.data || data.categories || data || [];
          if (Array.isArray(catList)) {
            setBackendCategories(catList);
          }
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    };

    if (backendURL) {
      fetchCategories();
    }
  }, [backendURL]);

  // Map each DB category to its name and category image
  const displayCategories = useMemo(() => {
    if (!backendCategories || backendCategories.length === 0) {
      return [];
    }

    return backendCategories.map((cat) => {
      const catName = (cat.name || cat.title || "").trim();
      const catId = cat._id || cat.id;

      // Use uploaded category image; fallback to DEFAULT_PLACEHOLDER if not uploaded
      const finalImage = cat.image?.trim() || DEFAULT_PLACEHOLDER;

      return {
        id: catId || catName,
        name: catName,
        displayName: catName.toUpperCase(),
        image: finalImage,
      };
    }).filter(cat => cat.name.length > 0);
  }, [backendCategories]);

  // Detect whether categories overflow the container width (e.g. mobile/tablet or many categories)
  useEffect(() => {
    const checkOverflow = () => {
      const container = scrollRef.current;
      const track = trackRef.current;
      if (!container || !track) return;
      // Compare single-set width against visible container width
      const singleWidth = isOverflowing ? track.scrollWidth / 2 : track.scrollWidth;
      setIsOverflowing(singleWidth > container.clientWidth + 2);
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [displayCategories.length, loading, isOverflowing]);

  // Continuous slow smooth auto-slide using requestAnimationFrame (never stop-and-go)
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !isOverflowing || isPaused || isDragging || loading) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let rafId;
    let lastTime = performance.now();
    let carry = 0;
    const speedPxPerSec = 28; // Slow, smooth continuous glide

    const step = (now) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;
      carry += (speedPxPerSec * dt) / 1000;

      if (carry >= 1) {
        const px = Math.floor(carry);
        carry -= px;
        container.scrollLeft += px;
        const half = container.scrollWidth / 2;
        if (half > 0 && container.scrollLeft >= half) {
          container.scrollLeft -= half;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isOverflowing, isPaused, isDragging, loading]);

  const handleArrowScroll = useCallback((direction) => {
    const container = scrollRef.current;
    if (!container) return;
    const amount = direction === "left" ? -240 : 240;
    container.scrollBy({ left: amount, behavior: "smooth" });
  }, []);

  const handleMouseDown = (e) => {
    const container = scrollRef.current;
    if (!container || !isOverflowing) return;
    dragStateRef.current = {
      active: true,
      startX: e.pageX - container.offsetLeft,
      scrollLeft: container.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    const container = scrollRef.current;
    if (!dragStateRef.current.active || !container) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = x - dragStateRef.current.startX;
    if (Math.abs(walk) > 5) {
      dragStateRef.current.moved = true;
    }
    container.scrollLeft = dragStateRef.current.scrollLeft - walk;
    const half = container.scrollWidth / 2;
    if (half > 0) {
      if (container.scrollLeft >= half) container.scrollLeft -= half;
      else if (container.scrollLeft < 0) container.scrollLeft += half;
    }
  };

  const stopDragging = () => {
    dragStateRef.current.active = false;
    setIsDragging(false);
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 50);
  };

  const renderedCategories = isOverflowing
    ? [...displayCategories, ...displayCategories]
    : displayCategories;

  // Prevent layout shift while loading categories
  if (loading && displayCategories.length === 0) {
    return (
      <section className="my-8 md:my-10 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto min-h-[150px]">
        <div className="flex flex-nowrap lg:justify-center items-center gap-4 sm:gap-7 md:gap-9 overflow-x-auto scrollbar-none pb-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex flex-col items-center flex-shrink-0 w-[96px] sm:w-[118px] md:w-[130px]">
              <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 bg-[#F5F8F2] animate-pulse rounded-full" />
              <div className="mt-3 h-3 w-16 bg-gray-200 animate-pulse rounded" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (displayCategories.length === 0) {
    return null;
  }

  return (
    <section
      className="my-8 md:my-10 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        stopDragging();
      }}
    >
      {/* Left Arrow */}
      {isOverflowing && (
        <button
          type="button"
          onClick={() => handleArrowScroll("left")}
          aria-label="Scroll categories left"
          className="absolute left-1 sm:left-2 top-[44px] sm:top-[52px] md:top-[60px] z-10 w-8 h-8 rounded-full bg-white/95 border border-[#D2DEC5] text-[#3b5327] hover:bg-[#587a3b] hover:text-white shadow-sm flex items-center justify-center transition-colors cursor-pointer"
        >
          <FaChevronLeft size={12} />
        </button>
      )}

      {/* Vince-style circular category strip: single horizontal row, hidden scrollbar, drag + arrows + smooth continuous slide */}
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className={`overflow-x-auto scrollbar-none select-none ${isOverflowing ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        <div
          ref={trackRef}
          className={`flex flex-nowrap items-start gap-4 sm:gap-7 md:gap-9 w-max min-w-full ${
            isOverflowing ? "justify-start px-6 sm:px-8" : "justify-center"
          }`}
        >
          {renderedCategories.map((item, idx) => (
            <Link
              key={`${item.id || item.name}-${idx}`}
              to={categoryPath(item.name)}
              draggable={false}
              onClick={(e) => {
                if (dragStateRef.current.moved) {
                  e.preventDefault();
                }
              }}
              className="group flex flex-col items-center flex-shrink-0 select-none w-[96px] sm:w-[118px] md:w-[130px]"
            >
              {/* Circular thumbnail on soft olive-50 background */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full bg-[#F5F8F2] border-2 border-[#E8EFE2] group-hover:border-[#587a3b] overflow-hidden relative shadow-sm transition-all duration-300 group-hover:shadow-md p-1.5">
                <div className="w-full h-full rounded-full overflow-hidden">
                  <img
                    src={getOptimizedImageUrl(item.image, { width: 240, quality: 'auto' })}
                    alt={item.name}
                    width="128"
                    height="128"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
                    onError={(e) => {
                      e.target.src = DEFAULT_PLACEHOLDER;
                    }}
                  />
                </div>
              </div>

              {/* Category Label */}
              <p className="mt-3 text-[11px] sm:text-xs font-medium tracking-wider text-[#17220E] uppercase text-center group-hover:text-[#587a3b] transition-colors leading-tight">
                {item.displayName}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Right Arrow */}
      {isOverflowing && (
        <button
          type="button"
          onClick={() => handleArrowScroll("right")}
          aria-label="Scroll categories right"
          className="absolute right-1 sm:right-2 top-[44px] sm:top-[52px] md:top-[60px] z-10 w-8 h-8 rounded-full bg-white/95 border border-[#D2DEC5] text-[#3b5327] hover:bg-[#587a3b] hover:text-white shadow-sm flex items-center justify-center transition-colors cursor-pointer"
        >
          <FaChevronRight size={12} />
        </button>
      )}
    </section>
  );
};

export default ShopByCategory;
