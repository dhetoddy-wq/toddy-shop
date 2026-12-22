"use client";
import { useEffect, useState } from "react";

export default function ReviewCarousel({ reviews }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = reviews.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, 4500);
    return () => clearInterval(id);
  }, [count, paused]);

  if (!count) return null;

  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const next = () => setIndex((i) => (i + 1) % count);

  return (
    <div
      className="review-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Guest reviews"
    >
      <div className="review-viewport">
        <div className="review-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {reviews.map((r) => (
            <article className={`review-slide${r.image_url ? "" : " review-slide--text"}`} key={r.id}>
              {r.image_url && (
                <img
                  src={r.image_url}
                  alt={r.author}
                  className="testimonial-dish"
                  loading="lazy"
                />
              )}
              <div>
                <div className="stars" aria-label={`${r.rating} out of 5 stars`}>
                  {"★".repeat(Math.max(1, Math.min(5, r.rating || 5)))}
                </div>
                <p className="review-quote">&ldquo;{r.quote}&rdquo;</p>
                <div className="review-author">— {r.author}</div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {count > 1 && (
        <div className="review-controls">
          <button type="button" className="review-arrow" onClick={prev} aria-label="Previous review">
            ‹
          </button>
          <div className="review-dots" role="tablist" aria-label="Choose a review">
            {reviews.map((r, i) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Review ${i + 1} by ${r.author}`}
                className={`review-dot${i === index ? " active" : ""}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
          <button type="button" className="review-arrow" onClick={next} aria-label="Next review">
            ›
          </button>
        </div>
      )}
    </div>
  );
}
