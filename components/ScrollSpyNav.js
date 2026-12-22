"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "./LanguageContext";

const SECTIONS = [
  { id: "gallery", en: "Gallery", ml: "ചിത്രങ്ങൾ" },
  { id: "kitchen", en: "Highlights", ml: "പ്രത്യേകതകൾ" },
  { id: "menu", en: "Menu & Rates", ml: "മെനുവും നിരക്കുകളും" },
  { id: "story", en: "Story", ml: "ചരിത്രം" },
  { id: "find-us", en: "Find us", ml: "വിലാസം" },
];

export default function ScrollSpyNav({ name, nameMl }) {
  const { t } = useLang();
  const [active, setActive] = useState("");
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const update = () => {
      setShowTop(window.scrollY > 500);

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActive("find-us");
        return;
      }

      const offset = 150;
      let current = "";
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      setActive(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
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
          </nav>
        </header>
      </div>

      {showTop && (
        <a href="#" className="back-top" aria-label="Back to top">
          ↑ Top
        </a>
      )}
    </>
  );
}
