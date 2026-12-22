// A small original illustration: coconut palms over the backwater.
export default function Scene() {
  const palm = (x, y, scale) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 150 C 6 100, 2 50, 22 0" fill="none" stroke="#6b4a2b" strokeWidth="9" strokeLinecap="round" />
      <g fill="none" stroke="#1f5c40" strokeWidth="8" strokeLinecap="round">
        <path d="M22 0 C -5 -20, -35 -15, -55 10" />
        <path d="M22 0 C 5 -30, -15 -40, -40 -35" />
        <path d="M22 0 C 30 -30, 50 -40, 75 -32" />
        <path d="M22 0 C 50 -15, 75 -5, 88 20" />
        <path d="M22 0 C 40 5, 52 22, 52 42" />
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Coconut palms beside the backwater" className="scene">
      <rect width="400" height="300" fill="#f6dfb4" />
      <circle cx="290" cy="95" r="38" fill="#e8913a" />
      <rect y="190" width="400" height="110" fill="#2f7f7a" />
      <path d="M0 195 Q 90 165 190 192 T 400 185 V 200 H 0 Z" fill="#3d7a4a" />
      {palm(75, 80, 0.95)}
      {palm(140, 110, 0.65)}
      {palm(330, 95, 0.8)}
      <path d="M170 245 Q 230 270 300 245 Z" fill="#4a2f1b" />
      <path d="M205 245 Q 232 205 262 245 Z" fill="#a8672f" />
      <g stroke="#bfe0da" strokeWidth="3" strokeLinecap="round">
        <path d="M40 235 h45 M110 270 h60 M310 275 h50 M330 225 h35" />
      </g>
    </svg>
  );
}
