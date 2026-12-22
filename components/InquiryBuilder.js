"use client";
import { useState } from "react";
import { useLang } from "./LanguageContext";

export default function InquiryBuilder({ shopName, whatsapp }) {
  const { t } = useLang();
  const [guestName, setGuestName] = useState("");
  const [groupSize, setGroupSize] = useState("4");
  const [arrivalTime, setArrivalTime] = useState("12:30 PM");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  const lines = [
    `Hello ${shopName}!`,
    guestName.trim() ? `Name: ${guestName.trim()}` : null,
    `Group size: ${groupSize} people`,
    `Expected arrival: ${arrivalTime}`,
    note.trim() ? `Inquiry / Note: ${note.trim()}` : "Checking today's specials & seating.",
  ].filter(Boolean);

  const message = lines.join("\n");
  const cleanNumber = (whatsapp || "").replace(/\D/g, "");
  const waNumber = cleanNumber.length === 10 ? `91${cleanNumber}` : cleanNumber;
  const waHref = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}` : "";

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="inquiry-box">
      <h3>{t("Plan a visit / Check dish availability", "സന്ദർശനം പ്ലാൻ ചെയ്യുക / വിഭവങ്ങൾ തിരയുക")}</h3>
      <p className="lead">
        {t(
          "Coming with family or a group? Build a quick note to check today's fresh catch before you arrive.",
          "കുടുംബത്തോടൊപ്പം വരുന്നുണ്ടോ? വരുന്നതിന് മുമ്പ് ഇന്നത്തെ വിഭവങ്ങൾ ഉണ്ടോ എന്ന് ഉറപ്പാക്കുക."
        )}
      </p>

      <div className="admin-grid">
        <label>
          {t("Your name (optional)", "പേര് (നിർബന്ധമില്ല)")}
          <input
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder={t("e.g. Arun", "ഉദാ: അരുൺ")}
          />
        </label>
        <label>
          {t("Group size", "ആളുകളുടെ എണ്ണം")}
          <select value={groupSize} onChange={(e) => setGroupSize(e.target.value)}>
            <option value="2">2 {t("people", "പേർ")}</option>
            <option value="4">4 {t("people", "പേർ")}</option>
            <option value="6">6 {t("people", "പേർ")}</option>
            <option value="8+">8+ {t("people (Family table)", "പേർ (ഫാമിലി ടേബിൾ)")}</option>
          </select>
        </label>
        <label>
          {t("Arrival time", "എത്തുന്ന സമയം")}
          <select value={arrivalTime} onChange={(e) => setArrivalTime(e.target.value)}>
            <option value="11:30 AM">11:30 AM</option>
            <option value="12:30 PM">12:30 PM</option>
            <option value="1:30 PM">1:30 PM</option>
            <option value="2:30 PM">2:30 PM</option>
            <option value="5:30 PM">5:30 PM</option>
            <option value="7:00 PM">7:00 PM</option>
          </select>
        </label>
      </div>

      <label>
        {t("Dishes to check / seating note", "ചോദിക്കാനുള്ള വിഭവങ്ങൾ / കുറിപ്പ്")}
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t("Separate family room preferred", "കുടുംബത്തിന് പ്രത്യേക ഇരിപ്പിടം")}
        />
      </label>

      <div className="actions">
        {waHref ? (
          <a className="button" href={waHref} target="_blank" rel="noreferrer">
            {t("Send inquiry on WhatsApp", "വാട്ട്സ്ആപ്പിൽ ചോദിക്കുക")}
          </a>
        ) : (
          <span className="notice">
            {t(
              "WhatsApp number not set yet in /admin. Copy the message below or call the shop.",
              "/admin-ൽ വാട്ട്സ്ആപ്പ് നമ്പർ ചേർത്തിട്ടില്ല. സന്ദേശം കോപ്പി ചെയ്യുക."
            )}
          </span>
        )}
        <button type="button" className="button ghost" onClick={copyMessage}>
          {copied ? t("Copied!", "കോപ്പി ചെയ്തു!") : t("Copy message", "സന്ദേശം കോപ്പി ചെയ്യുക")}
        </button>
      </div>
    </div>
  );
}
