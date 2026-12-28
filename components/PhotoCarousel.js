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
    }, 4000);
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
          {images.map((src, i) => (
            <div className="photo-carousel-slide" key={src}>
              <img src={src} alt={`Dhe... Toddy Family Restaurant photo ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} />
            </div>
          ))}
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
          {count <= 12 ? (
            <div className="review-dots" role="tablist" aria-label="Choose a photo">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Photo ${i + 1}`}
                  className={`review-dot${i === index ? " active" : ""}`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          ) : (
            <span className="carousel-counter">
              {index + 1} / {count}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
