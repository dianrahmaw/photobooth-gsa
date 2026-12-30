/**
 * Origami Paper Plane icon & decorative flight-path motif for Gemini Voyage.
 */
export function PaperPlaneIcon({ className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top sunlit wing */}
      <path
        d="M58 10L8 29.5L26.5 36.5L58 10Z"
        fill="url(#planeTopWing)"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Inner fold shadow */}
      <path
        d="M58 10L26.5 36.5L30.5 52L38.5 41.5L58 10Z"
        fill="url(#planeInnerFold)"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Lower right wing */}
      <path
        d="M58 10L38.5 41.5L50 51L58 10Z"
        fill="url(#planeRightWing)"
        stroke="rgba(255,255,255,0.7)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Gemini 4-point sparkle near nose */}
      <path
        d="M14 11L15.3 14.7L19 16L15.3 17.3L14 21L12.7 17.3L9 16L12.7 14.7L14 11Z"
        fill="#38bdf8"
        opacity="0.9"
      />
      <defs>
        <linearGradient id="planeTopWing" x1="8" y1="29" x2="58" y2="10" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="planeInnerFold" x1="26" y1="52" x2="58" y2="10" gradientUnits="userSpaceOnUse">
          <stop stopColor="#173a6e" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="planeRightWing" x1="38" y1="45" x2="58" y2="10" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function VoyageBackgroundDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Ambient sky glows */}
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#38bdf8]/20 blur-[110px]" />
      <div className="absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-[#173a6e]/60 blur-[120px]" />
      <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-[#38bdf8]/15 blur-[100px]" />

      {/* Subtle curved paper-plane flight trail across background */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full object-cover opacity-35"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-60 690C190 640 310 420 560 440C790 460 880 260 1160 190C1280 160 1390 130 1490 90"
          stroke="url(#trailStroke)"
          strokeWidth="2"
          strokeDasharray="8 10"
          strokeLinecap="round"
        />
        {/* Small constellation sparkles */}
        <circle cx="190" cy="210" r="2" fill="#e0f2fe" opacity="0.65" />
        <circle cx="420" cy="140" r="1.5" fill="#38bdf8" opacity="0.7" />
        <circle cx="960" cy="680" r="2" fill="#38bdf8" opacity="0.55" />
        <circle cx="1220" cy="480" r="2" fill="#e0f2fe" opacity="0.6" />
        <path
          d="M1140 175L1142.5 182.5L1150 185L1142.5 187.5L1140 195L1137.5 187.5L1130 185L1137.5 182.5L1140 175Z"
          fill="#38bdf8"
          opacity="0.85"
        />
        <path
          d="M270 515L272 521L278 523L272 525L270 531L268 525L262 523L268 521L270 515Z"
          fill="#e0f2fe"
          opacity="0.6"
        />
        <defs>
          <linearGradient id="trailStroke" x1="0" y1="690" x2="1440" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="0.4" stopColor="#38bdf8" stopOpacity="0.65" />
            <stop offset="0.8" stopColor="#e0f2fe" stopOpacity="0.75" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0.1" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
