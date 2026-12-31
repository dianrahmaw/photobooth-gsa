/**
 * Original glossy 3D-shaded campus & exploration vector charms inspired by the
 * playful Batch 2 · 2026 visual mood. No official Google, Gemini, or GSA logos.
 */

export function GradCapCharm({ className = '' }) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="capTop" x1="18" y1="22" x2="118" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="42%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="capBase" x1="36" y1="54" x2="100" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="55%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#0f2557" />
        </linearGradient>
        <linearGradient id="capRim" x1="14" y1="45" x2="126" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="tasselGrad" x1="108" y1="48" x2="108" y2="102" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      {/* Cap crown */}
      <path
        d="M38 56 L102 56 L98 84 C98 92 84 98 70 98 C56 98 42 92 42 84 Z"
        fill="url(#capBase)"
        stroke="#93c5fd"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      {/* Subtle glossy shine on crown */}
      <path
        d="M46 66 C56 72 68 74 84 71 C74 84 54 88 46 81 Z"
        fill="#bfdbfe"
        fillOpacity="0.28"
      />
      {/* Mortarboard top */}
      <path
        d="M70 18 L128 45 L70 72 L12 45 Z"
        fill="url(#capTop)"
        stroke="url(#capRim)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Top glossy highlight */}
      <path d="M70 22 L116 44 L70 50 L24 44 Z" fill="#e0f2fe" fillOpacity="0.24" />
      {/* Tassel cord & drop */}
      <path
        d="M70 45 L108 55 L108 82"
        stroke="url(#tasselGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="70" cy="45" r="5" fill="#e0f2fe" stroke="#3b82f6" strokeWidth="1.5" />
      <rect x="103" y="80" width="10" height="20" rx="4" fill="url(#tasselGrad)" />
      {/* Tiny sparkle */}
      <path d="M28 24 L30 30 L36 32 L30 34 L28 40 L26 34 L20 32 L26 30 Z" fill="#e0f2fe" />
    </svg>
  );
}

export function LightbulbCharm({ className = '' }) {
  return (
    <svg
      viewBox="0 0 110 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="bulbGlow" cx="50%" cy="42%" r="54%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
          <stop offset="42%" stopColor="#7dd3fc" stopOpacity="0.58" />
          <stop offset="78%" stopColor="#34d399" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.18" />
        </radialGradient>
        <linearGradient id="bulbRim" x1="20" y1="16" x2="90" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="bulbBase" x1="38" y1="90" x2="72" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Soft halo */}
      <circle cx="55" cy="48" r="42" fill="#fde047" fillOpacity="0.14" />
      {/* Glass bulb */}
      <path
        d="M55 12 C33 12 18 28 18 49 C18 63 26 72 34 80 C37 83 39 87 40 91 H70 C71 87 73 83 76 80 C84 72 92 63 92 49 C92 28 77 12 55 12 Z"
        fill="url(#bulbGlow)"
        stroke="url(#bulbRim)"
        strokeWidth="2.4"
      />
      {/* Specular glass curve */}
      <path
        d="M32 38 C34 26 43 20 53 20"
        stroke="#ffffff"
        strokeOpacity="0.82"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Glowing 4-point star filament */}
      <path
        d="M55 29 L59.5 44.5 L75 49 L59.5 53.5 L55 69 L50.5 53.5 L35 49 L50.5 44.5 Z"
        fill="#fef08a"
      />
      <path d="M48 91 L52 67 M62 91 L58 67" stroke="#e0f2fe" strokeWidth="1.6" strokeOpacity="0.7" />
      {/* Screw cap base */}
      <rect x="38" y="90" width="34" height="8" rx="4" fill="url(#bulbBase)" />
      <rect x="40" y="99" width="30" height="7" rx="3.5" fill="url(#bulbBase)" />
      <path d="M45 107 H65 C64 114 59 118 55 118 C51 118 46 114 45 107 Z" fill="#64748b" />
    </svg>
  );
}

export function MegaphoneCharm({ className = '' }) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="megaBody" x1="20" y1="64" x2="108" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="48%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id="megaTrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="50%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>

      {/* Handle */}
      <path
        d="M44 68 L54 102 C56 106 62 107 66 104 L68 102 C70 100 71 97 70 94 L62 64 Z"
        fill="url(#megaBody)"
        stroke="#bae6fd"
        strokeOpacity="0.6"
        strokeWidth="1.6"
      />
      {/* Main horn */}
      <path
        d="M24 52 C24 44 29 38 36 37 L92 18 C98 16 104 20 106 26 L118 68 C120 74 116 80 110 81 L48 73 C34 71 24 64 24 52 Z"
        fill="url(#megaBody)"
        stroke="#a7f3d0"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
      {/* Chrome ring */}
      <path
        d="M48 33 L59 75"
        stroke="url(#megaTrim)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Glossy shine strip */}
      <path
        d="M36 44 L89 26"
        stroke="#e0f2fe"
        strokeOpacity="0.72"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Mouth ellipse */}
      <ellipse
        cx="108"
        cy="49"
        rx="12"
        ry="31"
        transform="rotate(-16 108 49)"
        fill="#064e3b"
        fillOpacity="0.5"
        stroke="#bae6fd"
        strokeWidth="2.4"
      />
      {/* Inner cone accent */}
      <ellipse
        cx="105"
        cy="50"
        rx="5"
        ry="11"
        transform="rotate(-16 105 50)"
        fill="#6ee7b7"
        fillOpacity="0.85"
      />
      {/* Sparkle */}
      <path d="M124 18 L126.5 25 L133.5 27.5 L126.5 30 L124 37 L121.5 30 L114.5 27.5 L121.5 25 Z" fill="#fef08a" />
    </svg>
  );
}

export function GlobeCharm({ className = '' }) {
  return (
    <svg
      viewBox="0 0 120 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="globeGlass" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="48%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#064e3b" />
        </radialGradient>
        <linearGradient id="globeStand" x1="20" y1="16" x2="98" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f1f5f9" />
          <stop offset="50%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Stand base */}
      <ellipse cx="58" cy="112" rx="26" ry="7" fill="url(#globeStand)" />
      <rect x="53" y="96" width="10" height="16" rx="4" fill="url(#globeStand)" />
      {/* Meridian arc */}
      <path
        d="M72 12 C96 20 106 48 96 74 C88 92 70 100 50 96"
        stroke="url(#globeStand)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Emerald sphere */}
      <circle
        cx="54"
        cy="54"
        r="36"
        fill="url(#globeGlass)"
        stroke="#a7f3d0"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
      {/* Stylized translucent continents */}
      <path
        d="M32 36 C40 30 50 32 54 40 C56 46 48 52 44 58 C40 64 34 60 30 50 Z"
        fill="#d1fae5"
        fillOpacity="0.58"
      />
      <path
        d="M62 42 C72 40 82 48 80 58 C76 66 66 72 60 66 C56 62 56 48 62 42 Z"
        fill="#d1fae5"
        fillOpacity="0.52"
      />
      <path
        d="M42 70 C50 68 58 72 56 80 C50 84 42 82 40 76 Z"
        fill="#d1fae5"
        fillOpacity="0.45"
      />
      {/* Specular shine */}
      <path
        d="M32 38 C35 28 43 24 52 24"
        stroke="#ffffff"
        strokeOpacity="0.78"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function OpenBookCharm({ className = '' }) {
  return (
    <svg
      viewBox="0 0 130 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bookLeft" x1="14" y1="24" x2="64" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id="bookRight" x1="66" y1="24" x2="116" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>
      </defs>

      {/* Subtle cover */}
      <path
        d="M12 30 L65 44 L118 30 L114 76 L65 88 L16 76 Z"
        fill="#1e40af"
        fillOpacity="0.7"
        stroke="#7dd3fc"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      {/* Left page */}
      <path
        d="M18 22 C36 18 52 24 65 38 V78 C52 68 36 62 18 68 Z"
        fill="url(#bookLeft)"
        stroke="#ffffff"
        strokeWidth="1.6"
      />
      {/* Right page */}
      <path
        d="M112 22 C94 18 78 24 65 38 V78 C78 68 94 62 112 68 Z"
        fill="url(#bookRight)"
        stroke="#e0f2fe"
        strokeWidth="1.6"
      />
      {/* Soft text shimmer lines */}
      <path d="M29 36 C38 35 48 37 55 43" stroke="#60a5fa" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M29 48 C38 47 48 49 55 55" stroke="#60a5fa" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M101 36 C92 35 82 37 75 43" stroke="#3b82f6" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M101 48 C92 47 82 49 75 55" stroke="#3b82f6" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
