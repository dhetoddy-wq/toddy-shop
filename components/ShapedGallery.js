"use client";
import { useState } from "react";
import { useLang } from "./LanguageContext";

const FILTERS = [
  { id: "warm", en: "Warm Spice", ml: "സ്പൈസ് വാം" },
  { id: "golden", en: "Golden Hour", ml: "ഗോൾഡൻ" },
  { id: "coastal", en: "Cool Coastal", ml: "കോസ്റ്റൽ" },
  { id: "natural", en: "Original", ml: "യഥാർത്ഥം" },
];

const SPACES = [
  {
    shape: "shape-arch",
    src: "/images/shop-entrance.jpg",
    title: "Daytime Entrance & Hut Seating",
    caption: "Welcoming garden huts along Ayalur Road, Palakkad.",
  },
  {
    shape: "shape-petal",
    src: "/images/shop-roast-pan.jpg",
    title: "Slow-Cooked Nadan Meats",
    caption: "Freshly roasted in seasoned pans with roasted shallots and curry leaves.",
  },
  {
    shape: "shape-pill",
    src: "/images/shop-cottage.jpg",
    title: "Family Dining Cottage",
    caption: "Quiet, separate painted cottage space for families.",
  },
  {
    shape: "shape-circle",
    src: "/images/shop-fish-clams.jpg",
    title: "Fresh Fish & Clams",
    caption: "Daily market catch cooked in traditional Kerala masalas.",
  },
  {
    shape: "shape-cut",
    src: "/images/shop-mural.jpg",
    title: "Dhe... Toddy Mural",
    caption: "Our signature hand-painted wall celebrating nadan flavours.",
  },
  {
    shape: "shape-drop",
    src: "/images/shop-kitchen.jpg",
    title: "Clean Open Kitchen",
    caption: "Hygienic stainless-steel kitchen preparing every order fresh.",
  },
];

export default function ShapedGallery() {
  const { t } = useLang();
  const [tone, setTone] = useState("warm");

  return (
    <section id="spaces" className="section">
      <div className="section-head">
        <h2>{t("Inside Dhe... Toddy · Real Photos", "യഥാർത്ഥ ചിത്രങ്ങൾ")}</h2>
        <div className="cat-pills no-print" style={{ margin: 0 }} role="group" aria-label="Photo color filter">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={tone === f.id ? "pill active" : "pill"}
              onClick={() => setTone(f.id)}
            >
              {t(f.en, f.ml)}
            </button>
          ))}
        </div>
      </div>
      <p className="lead">
        {t(
          "Our dining huts, family cottage, open kitchen, and freshly cooked dishes.",
          "ഞങ്ങളുടെ ഡൈനിംഗ് ഹട്ടുകളും കുടുംബ ഇരിപ്പിടവും അടുക്കളയും വിഭവങ്ങളും."
        )}
      </p>

      <div className={`shape-mosaic tone-${tone}`}>
        {SPACES.map((item) => (
          <figure key={item.src} className={`shape-card ${item.shape}`}>
            <div className="shape-frame">
              <img src={item.src} alt={item.title} loading="lazy" />
              <div className="shape-tint" aria-hidden="true" />
            </div>
            <figcaption className="shape-cap">
              <strong>{item.title}</strong>
              <span>{item.caption}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
