"use client";
import { useEffect, useRef, useState } from "react";

export default function PhotoCarousel({ images }) {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = images.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 12;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
        setIndex(0);
      } else {
        const step = Math.max(240, Math.round(el.clientWidth * 0.55));
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 2200);
    return () => clearInterval(id);
  }, [count, paused]);

  if (!count) return null;

  const stepBy = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.65));
    if (dir < 0 && el.scrollLeft <= 8) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    } else if (dir > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 12) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * step, behavior: "smooth" });
    }
  };

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const ratio = el.scrollLeft / (el.scrollWidth - el.clientWidth);
    setIndex(Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1)))));
  };

  return (
    <section
      className="photo-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Shop photo carousel"
    >
      <div className="photo-carousel-viewport">
        <div ref={trackRef} className="photo-carousel-strip" onScroll={onScroll}>
          {images.map((src, i) => (
            <div className="photo-carousel-card" key={src}>
              <img src={src} alt={`Dhe... Toddy Family Restaurant photo ${i + 1}`} loading={i < 4 ? "eager" : "lazy"} />
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <button type="button" className="carousel-btn carousel-btn--prev" onClick={() => stepBy(-1)} aria-label="Previous photos">
              ‹
            </button>
            <button type="button" className="carousel-btn carousel-btn--next" onClick={() => stepBy(1)} aria-label="Next photos">
              ›
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="review-controls">
          <span className="carousel-counter">
            {index + 1} / {count}
          </span>
        </div>
      )}
    </section>
  );
}
