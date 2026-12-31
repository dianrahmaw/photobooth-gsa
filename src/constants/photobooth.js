export const LAYOUTS = {
  strip: {
    id: 'strip',
    label: 'Photo Strip',
    shortLabel: '3-Shot Strip',
    shots: 3,
    // Exact 1:3 ratio (50mm x 150mm) so 2 side-by-side strips form exact 2:3 4R (100mm x 150mm / 1800x2700px)
    width: 900,
    height: 2700,
    previewAspect: 'aspect-[4/3]',
    slots: [
      { x: 96, y: 330, width: 708, height: 531 },
      { x: 96, y: 1005, width: 708, height: 531 },
      { x: 96, y: 1680, width: 708, height: 531 },
    ],
  },
};

export const FRAMES = [
  {
    id: 'voyage',
    name: 'Gemini Voyage',
    description: 'Deep navy to sky blue',
    accentColor: '#38bdf8',
    assets: {
      strip: '/frames/strip-voyage.svg',
    },
  },
  {
    id: 'voyage-sky',
    name: 'Sky Mist',
    description: 'Light, crisp sky blue',
    accentColor: '#7dd3fc',
    assets: {
      strip: '/frames/strip-voyage-sky.svg',
    },
  },
  {
    id: 'voyage-midnight',
    name: 'Deep Navy',
    description: 'Dark, clean, and minimal',
    accentColor: '#173a6e',
    assets: {
      strip: '/frames/strip-voyage-midnight.svg',
    },
  },
];

export const FILTERS = [
  {
    id: 'normal',
    name: 'Normal',
    cssFilter: 'none',
    swatch: 'linear-gradient(135deg, #38bdf8, #818cf8)',
  },
  {
    id: 'bw',
    name: 'B&W',
    cssFilter: 'grayscale(100%) contrast(1.08)',
    swatch: 'linear-gradient(135deg, #0f172a, #cbd5e1)',
  },
  {
    id: 'warm',
    name: 'Warm',
    cssFilter: 'sepia(0.28) saturate(1.25) contrast(1.04) brightness(1.02)',
    swatch: 'linear-gradient(135deg, #f59e0b, #fb923c)',
  },
  {
    id: 'cool',
    name: 'Cool',
    cssFilter: 'saturate(0.92) hue-rotate(12deg) contrast(1.06) brightness(1.03)',
    swatch: 'linear-gradient(135deg, #38bdf8, #173a6e)',
  },
  {
    id: 'bright',
    name: 'Bright',
    cssFilter: 'brightness(1.12) saturate(1.18) contrast(1.04)',
    swatch: 'linear-gradient(135deg, #bae6fd, #6ee7b7)',
  },
];

export const TIMER_OPTIONS = [
  { value: 3, label: '3s' },
  { value: 5, label: '5s' },
];
