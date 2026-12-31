import { LAYOUTS } from '../constants/photobooth';

const STORAGE_KEY = 'gsa_voyage_custom_frames_v1';

export function loadCustomFrames() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomFrames(frames) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(frames));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Browser storage is full. You can still use this frame for the current session, or remove an older custom frame.',
    };
  }
}

export function processUploadedFrameFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file (transparent PNG, SVG, or WebP).'));
      return;
    }

    const layout = LAYOUTS.strip;
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.onload = () => {
      const rawDataUrl = reader.result;

      if (file.type === 'image/svg+xml') {
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        // Preserve natural height ratio for legacy 900x2160 custom frames so cutouts stay aligned
        const naturalRatio = img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 3;
        const targetHeight =
          naturalRatio < 2.7 ? Math.round(layout.width * naturalRatio) : layout.height;

        const canvas = document.createElement('canvas');
        canvas.width = layout.width;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, layout.width, targetHeight);
        ctx.drawImage(img, 0, 0, layout.width, targetHeight);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('The image file appears invalid or corrupted.'));
      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
  });
}

export function downloadFrameGuideTemplate() {
  const layout = LAYOUTS.strip;
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 2700" width="900" height="2700">
  <!-- Gemini Voyage Photo Strip Template (900 x 2700 px — 1:3 ratio, 2 strips per 4R 4x6 in sheet) -->
  <path fill="#0b192c" fill-rule="evenodd" d="M0,0 H900 V2700 H0 Z M120,330 H780 A24,24 0 0 1 804,354 V837 A24,24 0 0 1 780,861 H120 A24,24 0 0 1 96,837 V354 A24,24 0 0 1 120,330 Z M120,1005 H780 A24,24 0 0 1 804,1029 V1512 A24,24 0 0 1 780,1536 H120 A24,24 0 0 1 96,1512 V1029 A24,24 0 0 1 120,1005 Z M120,1680 H780 A24,24 0 0 1 804,1704 V2187 A24,24 0 0 1 780,2211 H120 A24,24 0 0 1 96,2187 V1704 A24,24 0 0 1 120,1680 Z"/>
  <!-- Guide lines for the 3 photo slots (keep the inside transparent when exporting PNG) -->
  <rect x="96" y="330" width="708" height="531" rx="24" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <rect x="96" y="1005" width="708" height="531" rx="24" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <rect x="96" y="1680" width="708" height="531" rx="24" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <text x="450" y="2460" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="#e0f2fe">Gemini Voyage 2026 Design Area (900 x 2700 px)</text>
</svg>`;

  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `template-strip-gemini-voyage-${layout.width}x${layout.height}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
