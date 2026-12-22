"use client";
import { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext({ lang: "en", setLang: () => {}, t: (en) => en });

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("shop_lang");
    if (saved === "ml" || saved === "en") setLangState(saved);
  }, []);

  function setLang(next) {
    setLangState(next);
    window.localStorage.setItem("shop_lang", next);
  }

  const t = (en, ml) => (lang === "ml" && ml ? ml : en);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

export function LangText({ en, ml }) {
  const { t } = useLang();
  return <>{t(en, ml)}</>;
}

export function LanguageToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-toggle" role="group" aria-label="Language switch">
      <button
        type="button"
        className={lang === "en" ? "active" : ""}
        onClick={() => setLang("en")}
      >
        EN
      </button>
      <button
        type="button"
        className={lang === "ml" ? "active" : ""}
        onClick={() => setLang("ml")}
      >
        മലയാളം
      </button>
    </div>
  );
}
