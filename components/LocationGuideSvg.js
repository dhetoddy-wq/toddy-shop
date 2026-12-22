export default function LocationGuideSvg({ className = "" }) {
  return (
    <svg
      viewBox="0 0 190 180"
      className={className}
      style={{ overflow: "visible" }}
      aria-hidden="true"
    >
      <ellipse cx="110" cy="164" rx="46" ry="8" fill="rgba(27, 94, 63, 0.14)" />
      <g className="guide-pin-group" transform="translate(36, 62)">
        <circle cx="0" cy="-2" r="22" className="guide-pin-ring" />
        <path
          d="M0-26c-8.8 0-16 7-16 15.6 0 11 16 26.4 16 26.4s16-15.4 16-26.4C16-19 8.8-26 0-26zm0 21a5.4 5.4 0 1 1 0-10.8 5.4 5.4 0 0 1 0 10.8z"
          fill="#d95318"
          stroke="#ffffff"
          strokeWidth="2"
        />
      </g>
      <path d="M88 108 L132 108 L136 160 L84 160 Z" fill="#fdfaf2" stroke="#1b5e3f" strokeWidth="2.5" />
      <line x1="85" y1="151" x2="135" y2="151" stroke="#d49422" strokeWidth="3.5" />
      <path d="M82 64 Q110 56 138 64 L134 110 L86 110 Z" fill="#ffffff" stroke="#1b5e3f" strokeWidth="2.5" />
      <path d="M104 62 L110 74 L116 62" fill="none" stroke="#1b5e3f" strokeWidth="2" />
      <path d="M136 68 Q148 88 140 107" fill="none" stroke="#e2a878" strokeWidth="9" strokeLinecap="round" />
      <g className="guide-arm">
        <path d="M86 70 Q66 80 50 88" fill="none" stroke="#e2a878" strokeWidth="9.5" strokeLinecap="round" />
        <circle cx="48" cy="88" r="5.5" fill="#e2a878" />
        <path d="M46 88 L34 86" stroke="#e2a878" strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <rect x="89" y="50" width="14" height="14" rx="5" fill="#e2a878" />
      <circle cx="110" cy="36" r="19" fill="#e2a878" stroke="#1b5e3f" strokeWidth="2" />
      <path d="M91 33 Q93 14 111 14 Q129 15 129 33 Q120 23 110 24 Q100 23 91 33 Z" fill="#231f1b" />
      <circle cx="103" cy="35" r="2.1" fill="#1f1c17" />
      <circle cx="116" cy="35" r="2.1" fill="#1f1c17" />
      <path d="M101 42 Q110 38 119 42" fill="none" stroke="#231f17" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M104 46 Q110 50 116 46" fill="none" stroke="#a83c0d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
