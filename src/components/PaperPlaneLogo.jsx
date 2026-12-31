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
      {/* Diagonal Milky Way / cosmic studio wash */}
      <div
        className="absolute -right-28 -top-24 h-[520px] w-[520px] rounded-full opacity-55 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.45) 0%, rgba(37, 99, 235, 0.18) 45%, rgba(5, 12, 27, 0) 74%)',
        }}
      />
      <div
        className="absolute -bottom-28 -left-24 h-[500px] w-[500px] rounded-full opacity-50 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(79, 70, 229, 0.36) 0%, rgba(23, 58, 110, 0.2) 48%, rgba(5, 12, 27, 0) 75%)',
        }}
      />

      {/* Constellation line-art + starfield SVG */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Subtle left constellation */}
        <g stroke="#93c5fd" strokeOpacity="0.18" strokeWidth="1">
          <path d="M110 210 L175 168 L242 205 L218 286 L146 312 Z" />
          <path d="M175 168 L208 118" />
          <path d="M242 205 L302 246" />
        </g>
        <g fill="#e0f2fe" fillOpacity="0.55">
          <circle cx="110" cy="210" r="2.2" />
          <circle cx="175" cy="168" r="2.8" />
          <circle cx="242" cy="205" r="2" />
          <circle cx="218" cy="286" r="2.2" />
          <circle cx="146" cy="312" r="1.8" />
          <circle cx="208" cy="118" r="1.6" />
          <circle cx="302" cy="246" r="1.6" />
        </g>

        {/* Subtle right constellation */}
        <g stroke="#bae6fd" strokeOpacity="0.18" strokeWidth="1">
          <path d="M1185 182 L1258 148 L1338 192 L1312 276 L1228 294 L1176 244 Z" />
          <path d="M1258 148 L1284 96" />
          <path d="M1338 192 L1388 178" />
        </g>
        <g fill="#e0f2fe" fillOpacity="0.55">
          <circle cx="1185" cy="182" r="2" />
          <circle cx="1258" cy="148" r="2.8" />
          <circle cx="1338" cy="192" r="2.2" />
          <circle cx="1312" cy="276" r="2" />
          <circle cx="1228" cy="294" r="1.8" />
          <circle cx="1176" cy="244" r="1.6" />
          <circle cx="1284" cy="96" r="1.6" />
          <circle cx="1388" cy="178" r="1.5" />
        </g>

        {/* Scattered ambient stars */}
        <g fill="#ffffff">
          <circle cx="64" cy="88" r="1.2" opacity="0.5" />
          <circle cx="318" cy="108" r="1.5" opacity="0.45" />
          <circle cx="446" cy="198" r="1.1" opacity="0.35" />
          <circle cx="520" cy="72" r="1.4" opacity="0.45" />
          <circle cx="690" cy="134" r="1.2" opacity="0.4" />
          <circle cx="792" cy="64" r="1.8" opacity="0.5" />
          <circle cx="944" cy="146" r="1.3" opacity="0.42" />
          <circle cx="1062" cy="92" r="1.5" opacity="0.48" />
          <circle cx="148" cy="486" r="1.3" opacity="0.36" />
          <circle cx="378" cy="412" r="1.1" opacity="0.32" />
          <circle cx="612" cy="368" r="1.2" opacity="0.28" />
          <circle cx="888" cy="342" r="1.1" opacity="0.3" />
          <circle cx="1096" cy="422" r="1.4" opacity="0.36" />
          <circle cx="1364" cy="412" r="1.2" opacity="0.4" />
          <circle cx="268" cy="642" r="1.3" opacity="0.35" />
          <circle cx="748" cy="618" r="1.1" opacity="0.28" />
          <circle cx="1218" cy="596" r="1.5" opacity="0.36" />
        </g>

        {/* Minimal 4-point cosmic sparkles (generic star accents, not a brand logo) */}
        <path
          d="M642 94 L644.5 102.5 L653 105 L644.5 107.5 L642 116 L639.5 107.5 L631 105 L639.5 102.5 Z"
          fill="#bae6fd"
          opacity="0.55"
        />
        <path
          d="M1018 242 L1021 251 L1030 254 L1021 257 L1018 266 L1015 257 L1006 254 L1015 251 Z"
          fill="#7dd3fc"
          opacity="0.5"
        />
        <path
          d="M396 292 L398 298 L404 300 L398 302 L396 308 L394 302 L388 300 L394 298 Z"
          fill="#e0f2fe"
          opacity="0.45"
        />
      </svg>

      {/* Soft dreamy layered clouds hugging the bottom corners (inspired by starry booth reference) */}
      <svg
        viewBox="0 0 1440 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-x-0 bottom-0 h-36 w-full sm:h-48"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="cloudLeftBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0f294d" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="cloudLeftFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="cloudRightBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0f1f44" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        {/* Left cloud bank */}
        <path
          d="M-20 240 V92 C36 62 96 72 132 110 C176 90 242 108 266 154 C318 140 374 162 406 198 C452 194 498 212 536 240 Z"
          fill="url(#cloudLeftBack)"
        />
        <path
          d="M-20 240 V138 C28 118 82 128 114 162 C156 146 210 162 238 198 C284 190 330 208 362 240 Z"
          fill="url(#cloudLeftFront)"
        />
        {/* Right cloud bank */}
        <path
          d="M1460 240 V112 C1408 88 1348 100 1316 138 C1268 122 1206 142 1182 184 C1132 174 1078 198 1044 240 Z"
          fill="url(#cloudRightBack)"
        />
        <path
          d="M1460 240 V156 C1414 138 1364 148 1332 180 C1288 168 1236 188 1206 240 Z"
          fill="url(#cloudLeftFront)"
        />
      </svg>
    </div>
  );
}
