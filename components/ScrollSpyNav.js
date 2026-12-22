"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageToggle, useLang } from "./LanguageContext";
import LocationGuideSvg from "./LocationGuideSvg";

const SECTIONS = [
  { id: "kitchen", en: "Highlights", ml: "പ്രത്യേകതകൾ" },
  { id: "gallery", en: "Gallery", ml: "ചിത്രങ്ങൾ" },
  { id: "menu", en: "Menu & Rates", ml: "മെനുവും നിരക്കുകളും" },
  { id: "story", en: "Story", ml: "ചരിത്രം" },
  { id: "find-us", en: "Find us", ml: "വിലാസം" },
];

export default function ScrollSpyNav({ name, nameMl, mapHref = "" }) {
  const { t } = useLang();
  const [active, setActive] = useState("");
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActive(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0.05, 0.2] }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div className="top-wrap">
        <header className="top">
          <Link href="/" className="brand">
            <img src="/images/logo.png" alt={nameMl || name} className="brand-logo" />
            <small>{name}</small>
          </Link>
          <nav aria-label="Primary">
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                href={`/#${s.id}`}
                className={
                  s.id === "find-us"
                    ? `nav-cta ${active === s.id ? "active" : ""}`
                    : active === s.id
                      ? "active"
                      : ""
                }
              >
                {t(s.en, s.ml)}
              </Link>
            ))}
            <LanguageToggle />
          </nav>
        </header>
        {mapHref && (
          <div className="mobile-nav-guide-wrap">
            <a
              href={mapHref}
              target="_blank"
              rel="noreferrer"
              className="mobile-nav-guide"
              aria-label="Click here for location on Google Maps"
            >
              <LocationGuideSvg className="mobile-nav-guide-svg" />
              <span className="mobile-nav-guide-text">
                <strong>
                  <span className="hero-guide-dot" aria-hidden="true" /> Click here for location!
                </strong>
                <span lang="ml">ലൊക്കേഷനായി ഇവിടെ ക്ലിക്ക് ചെയ്യുക</span>
              </span>
            </a>
          </div>
        )}
      </div>

      {showTop && (
        <a href="#" className="back-top" aria-label="Back to top">
          ↑ Top
        </a>
      )}
    </>
  );
}
