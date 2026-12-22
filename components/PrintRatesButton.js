"use client";
import { useLang } from "./LanguageContext";

export default function PrintRatesButton() {
  const { t } = useLang();
  return (
    <button type="button" className="button ghost no-print" onClick={() => window.print()}>
      {t("Print rate card", "നിരക്ക് പട്ടിക പ്രിന്റ് ചെയ്യുക")}
    </button>
  );
}
