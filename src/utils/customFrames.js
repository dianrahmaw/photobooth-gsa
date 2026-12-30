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
        const canvas = document.createElement('canvas');
        canvas.width = layout.width;
        canvas.height = layout.height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, layout.width, layout.height);
        ctx.drawImage(img, 0, 0, layout.width, layout.height);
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
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 2160" width="900" height="2160">
  <!-- Template Photo Strip Gemini Voyage (900 x 2160 px) -->
  <path fill="#0b192c" fill-rule="evenodd" d="M0,0 H900 V2160 H0 Z M80,120 H820 A22,22 0 0 1 842,142 V683 A22,22 0 0 1 820,705 H80 A22,22 0 0 1 58,683 V142 A22,22 0 0 1 80,120 Z M80,745 H820 A22,22 0 0 1 842,767 V1308 A22,22 0 0 1 820,1330 H80 A22,22 0 0 1 58,1308 V767 A22,22 0 0 1 80,745 Z M80,1370 H820 A22,22 0 0 1 842,1392 V1933 A22,22 0 0 1 820,1955 H80 A22,22 0 0 1 58,1933 V1392 A22,22 0 0 1 80,1370 Z"/>
  <!-- Garis bantu 3 slot foto (biarkan bagian dalam transparan saat export PNG) -->
  <rect x="58" y="120" width="784" height="585" rx="22" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <rect x="58" y="745" width="784" height="585" rx="22" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <rect x="58" y="1370" width="784" height="585" rx="22" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="14 10"/>
  <text x="450" y="2070" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="#e0f2fe">Gemini Voyage • Area Desain (900 × 2160 px)</text>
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
