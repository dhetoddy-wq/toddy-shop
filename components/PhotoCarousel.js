"use client";
import { useEffect, useState } from "react";

export default function PhotoCarousel({ images }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = images.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, 2200);
    return () => clearInterval(id);
  }, [count, paused]);

  if (!count) return null;

  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const next = () => setIndex((i) => (i + 1) % count);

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
        <div className="photo-carousel-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {images.map((item, i) => {
            const src = typeof item === "string" ? item : item.image_url;
            const alt = (typeof item === "object" && item.title) || `Dhe... Toddy Family Restaurant photo ${i + 1}`;
            const key = (typeof item === "object" && item.id) || src;
            return (
              <div className="photo-carousel-slide" key={key}>
                <img src={src} alt="" className="photo-carousel-bg" aria-hidden="true" loading={i < 2 ? "eager" : "lazy"} />
                <img
                  src={src}
                  alt={alt}
                  className="photo-carousel-fg"
                  loading={i < 2 ? "eager" : "lazy"}
                />
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <>
            <button type="button" className="carousel-btn carousel-btn--prev" onClick={prev} aria-label="Previous photo">
              ‹
            </button>
            <button type="button" className="carousel-btn carousel-btn--next" onClick={next} aria-label="Next photo">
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
