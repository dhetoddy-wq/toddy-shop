"use client";
import { useEffect, useRef, useState } from "react";

export default function AdminMenuSearch({ categories }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [onlyUnavailable, setOnlyUnavailable] = useState(false);
  const [visibleCount, setVisibleCount] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    const panel = rootRef.current?.closest(".panel");
    if (!panel) return;
    const q = query.trim().toLowerCase();
    let count = 0;

    panel.querySelectorAll(".admin-cat").forEach((catEl) => {
      const catName = catEl.dataset.cat || "";
      const catMatches = category === "All" || catName === category;
      let catVisible = 0;

      catEl.querySelectorAll(".admin-item").forEach((itemEl) => {
        const text = (itemEl.dataset.search || "").toLowerCase();
        const available = itemEl.dataset.available === "true";
        const show = catMatches && (!q || text.includes(q)) && (!onlyUnavailable || !available);
        itemEl.hidden = !show;
        if (show) {
          catVisible += 1;
          count += 1;
        }
      });

      catEl.hidden = catVisible === 0;
    });

    setVisibleCount(count);
  }, [query, category, onlyUnavailable]);

  return (
    <div ref={rootRef} className="admin-filter-bar">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search dishes by name, Malayalam, or description..."
        aria-label="Search menu items"
      />
      <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
        <option value="All">All categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <label className="check">
        <input
          type="checkbox"
          checked={onlyUnavailable}
          onChange={(e) => setOnlyUnavailable(e.target.checked)}
        />
        Only unavailable
      </label>
      {visibleCount !== null && (query || category !== "All" || onlyUnavailable) && (
        <span className="admin-filter-count">{visibleCount} shown</span>
      )}
    </div>
  );
}
