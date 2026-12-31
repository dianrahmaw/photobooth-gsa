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
        'Penyimpanan browser penuh. Frame tetap bisa dipakai di sesi ini, atau hapus frame custom lama.',
    };
  }
}

export function processUploadedFrameFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (PNG transparan, SVG, atau WebP).'));
      return;
    }

    const layout = LAYOUTS.strip;
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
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
      img.onerror = () => reject(new Error('Gambar tidak valid atau rusak.'));
      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
  });
}

export function downloadFrameGuideTemplate() {
  const layout = LAYOUTS.strip;
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 2700" width="900" height="2700">
  <!-- Template Photo Strip Gemini Voyage (900 x 2700 px — rasio 1:3 pas 2 strip di kertas 4R 100x150mm) -->
  <path fill="#0b192c" fill-rule="evenodd" d="M0,0 H900 V2700 H0 Z M64,270 H836 A22,22 0 0 1 858,292 V860 A22,22 0 0 1 836,882 H64 A22,22 0 0 1 42,860 V292 A22,22 0 0 1 64,270 Z M64,972 H836 A22,22 0 0 1 858,994 V1562 A22,22 0 0 1 836,1584 H64 A22,22 0 0 1 42,1562 V994 A22,22 0 0 1 64,972 Z M64,1674 H836 A22,22 0 0 1 858,1696 V2264 A22,22 0 0 1 836,2286 H64 A22,22 0 0 1 42,2264 V1696 A22,22 0 0 1 64,1674 Z"/>
  <!-- Garis bantu 3 slot foto (biarkan bagian dalam transparan saat export PNG) -->
  <rect x="42" y="270" width="816" height="612" rx="22" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <rect x="42" y="972" width="816" height="612" rx="22" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <rect x="42" y="1674" width="816" height="612" rx="22" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <text x="450" y="2500" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="#e0f2fe">Gemini Voyage • Area Desain (900 × 2700 px)</text>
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
