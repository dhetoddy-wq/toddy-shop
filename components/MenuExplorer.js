"use client";
import { useMemo, useState } from "react";
import { useLang } from "./LanguageContext";

const formatPrice = (item, t) =>
  !item.available
    ? t("Not today", "ഇന്ന് ലഭ്യമല്ല")
    : item.price != null
      ? `₹${item.price}`
      : null;

export default function MenuExplorer({ items }) {
  const { t } = useLang();
  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);
  const [activeCat, setActiveCat] = useState("All");
  const [query, setQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (activeCat !== "All" && i.category !== activeCat) return false;
      if (onlyAvailable && !i.available) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        (i.name_ml && i.name_ml.toLowerCase().includes(q)) ||
        (i.description && i.description.toLowerCase().includes(q)) ||
        i.category.toLowerCase().includes(q)
      );
    });
  }, [items, activeCat, query, onlyAvailable]);

  const visibleCategories = useMemo(
    () => [...new Set(filtered.map((i) => i.category))],
    [filtered]
  );

  return (
    <div>
      <div className="menu-controls">
        <div className="cat-pills" role="tablist" aria-label="Menu categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCat === "All"}
            className={activeCat === "All" ? "pill active" : "pill"}
            onClick={() => setActiveCat("All")}
          >
            {t("All", "എല്ലാം")} ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCat === cat}
              className={activeCat === cat ? "pill active" : "pill"}
              onClick={() => setActiveCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="menu-search-row">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search dishes (e.g. Karimeen, Duck, Kappa)…", "വിഭവങ്ങൾ തിരയുക...")}
            aria-label="Search menu"
          />
          <label className="check">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
            />
            {t("Available today only", "ഇന്ന് ലഭ്യമായവ മാത്രം")}
          </label>
        </div>
      </div>

      {visibleCategories.map((category) => (
        <div key={category} className="menu-cat">
          <h3>{category}</h3>
          <ul className="menu">
            {filtered
              .filter((i) => i.category === category)
              .map((i) => (
                <li key={i.id} className={i.available ? "" : "off"}>
                  <div className="menu-item-main">
                    {i.image_url && (
                      <img src={i.image_url} alt={i.name} className="menu-thumb" loading="lazy" />
                    )}
                    <div>
                      <strong>{i.name}</strong>{" "}
                      {i.name_ml && <span lang="ml" className="ml">{i.name_ml}</span>}
                      {i.description && <p>{i.description}</p>}
                    </div>
                  </div>
                  {formatPrice(i, t) && (
                    <div className="item-actions">
                      <span className="price">{formatPrice(i, t)}</span>
                    </div>
                  )}
                </li>
              ))}
          </ul>
        </div>
      ))}

      {!filtered.length && (
        <p className="notice">
          {t("No dishes match your filter. Try clearing the search.", "തിരയലുമായി പൊരുത്തപ്പെടുന്ന വിഭവങ്ങളൊന്നുമില്ല.")}
        </p>
      )}
    </div>
  );
}
