import { FILTERS, FRAMES, LAYOUTS } from '../constants/photobooth';

/**
 * Load an image URL (SVG or PNG) as an HTMLImageElement.
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Pixel-level fallback for browsers (e.g. older iOS Safari) that ignore ctx.filter.
 */
function applyPixelFilterFallback(ctx, width, height, filterId) {
  if (filterId === 'normal') return;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    if (filterId === 'bw') {
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      const contrasted = (gray - 128) * 1.08 + 128;
      r = g = b = contrasted;
    } else if (filterId === 'warm') {
      const sr = r * 0.393 + g * 0.769 + b * 0.189;
      const sg = r * 0.349 + g * 0.686 + b * 0.168;
      const sb = r * 0.272 + g * 0.534 + b * 0.131;
      r = r * 0.72 + sr * 0.28;
      g = g * 0.72 + sg * 0.28;
      b = b * 0.72 + sb * 0.28;
      r *= 1.04;
      g *= 1.02;
    } else if (filterId === 'cool') {
      r *= 0.94;
      g *= 1.01;
      b *= 1.1;
    } else if (filterId === 'bright') {
      r *= 1.12;
      g *= 1.12;
      b *= 1.12;
    }

    data[i] = Math.max(0, Math.min(255, r));
    data[i + 1] = Math.max(0, Math.min(255, g));
    data[i + 2] = Math.max(0, Math.min(255, b));
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Detect whether the current browser actually supports CanvasRenderingContext2D.filter.
 */
function supportsCanvasFilter() {
  try {
    const testCanvas = document.createElement('canvas');
    const testCtx = testCanvas.getContext('2d');
    return typeof testCtx?.filter === 'string';
  } catch {
    return false;
  }
}

/**
 * Capture a single frame from an active <video> element into an offscreen Canvas
 * cropped (object-cover) to targetWidth x targetHeight, with optional mirror & filter.
 */
export function captureVideoFrame(videoEl, { targetWidth, targetHeight, mirrored, filterId }) {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');

  const vw = videoEl.videoWidth || 1280;
  const vh = videoEl.videoHeight || 720;
  const videoRatio = vw / vh;
  const targetRatio = targetWidth / targetHeight;

  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;

  if (videoRatio > targetRatio) {
    sw = vh * targetRatio;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / targetRatio;
    sy = (vh - sh) / 2;
  }

  const filterObj = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const canUseCtxFilter = supportsCanvasFilter();

  ctx.save();
  if (canUseCtxFilter && filterObj.cssFilter !== 'none') {
    ctx.filter = filterObj.cssFilter;
  }
  if (mirrored) {
    ctx.translate(targetWidth, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
  ctx.restore();

  if (!canUseCtxFilter && filterId !== 'normal') {
    applyPixelFilterFallback(ctx, targetWidth, targetHeight, filterId);
  }

  return canvas.toDataURL('image/jpeg', 0.94);
}

const LEGACY_STRIP_HEIGHT = 2160;
const LEGACY_STRIP_SLOTS = [
  { x: 58, y: 120, width: 784, height: 585 },
  { x: 58, y: 745, width: 784, height: 585 },
  { x: 58, y: 1370, width: 784, height: 585 },
];

function drawShotCover(ctx, img, slot) {
  const imgRatio = img.width / img.height;
  const slotRatio = slot.width / slot.height;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > slotRatio) {
    sw = img.height * slotRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / slotRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, slot.x, slot.y, slot.width, slot.height);
}

/**
 * Composite captured shot data URLs + selected Gemini Voyage / custom frame SVG/PNG into a final high-res PNG.
 */
export async function renderFinalComposite({ shots, layoutId = 'strip', frameId, frame: frameOverride }) {
  const layout = LAYOUTS[layoutId] || LAYOUTS.strip;
  const frame = frameOverride || FRAMES.find((f) => f.id === frameId) || FRAMES[0];

  const canvas = document.createElement('canvas');
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext('2d');

  // Neutral background behind transparent frame areas
  ctx.fillStyle = frame.id === 'voyage-sky' ? '#f0f9ff' : '#0b192c';
  ctx.fillRect(0, 0, layout.width, layout.height);

  // Load captured shots and optional frame overlay
  const frameAssetUrl = frame.assets[layout.id];
  const [shotImages, frameImg] = await Promise.all([
    Promise.all(shots.map((src) => loadImage(src))),
    frameAssetUrl ? loadImage(frameAssetUrl) : Promise.resolve(null),
  ]);

  // Keep legacy 900x2160 custom frames properly aligned and un-stretched inside the 1:3 (900x2700) 4R strip
  const frameRatio =
    frameImg && frameImg.naturalWidth > 0 ? frameImg.naturalHeight / frameImg.naturalWidth : 3;
  const isLegacyCustomFrame = Boolean(frame.isCustom && frameImg && frameRatio < 2.7);

  if (isLegacyCustomFrame) {
    const legacyCanvas = document.createElement('canvas');
    legacyCanvas.width = layout.width;
    legacyCanvas.height = LEGACY_STRIP_HEIGHT;
    const legacyCtx = legacyCanvas.getContext('2d');

    legacyCtx.fillStyle = '#0b192c';
    legacyCtx.fillRect(0, 0, layout.width, LEGACY_STRIP_HEIGHT);

    LEGACY_STRIP_SLOTS.forEach((slot, idx) => {
      const img = shotImages[idx];
      if (img) drawShotCover(legacyCtx, img, slot);
    });

    legacyCtx.drawImage(frameImg, 0, 0, layout.width, LEGACY_STRIP_HEIGHT);

    const offsetY = Math.round((layout.height - LEGACY_STRIP_HEIGHT) / 2);
    const bottomHeight = layout.height - offsetY - LEGACY_STRIP_HEIGHT;

    // Extend top & bottom frame edge rows smoothly to fill full 1:3 height with zero white gap
    ctx.drawImage(legacyCanvas, 0, 0, layout.width, 1, 0, 0, layout.width, offsetY);
    ctx.drawImage(
      legacyCanvas,
      0,
      LEGACY_STRIP_HEIGHT - 1,
      layout.width,
      1,
      0,
      offsetY + LEGACY_STRIP_HEIGHT,
      layout.width,
      bottomHeight
    );
    ctx.drawImage(legacyCanvas, 0, offsetY);

    return canvas.toDataURL('image/png');
  }

  // Draw each captured shot into its designated slot
  layout.slots.forEach((slot, idx) => {
    const img = shotImages[idx];
    if (img) drawShotCover(ctx, img, slot);
  });

  // Draw frame overlay on top (SVG or PNG from public/frames/)
  if (frameImg) {
    ctx.drawImage(frameImg, 0, 0, layout.width, layout.height);
  }

  return canvas.toDataURL('image/png');
}

/**
 * Compose 2 identical strips onto an exact 2:3 4R canvas (1200 x 1800 px = 4in x 6in @ 300 DPI),
 * filling 100% width and 100% height with zero top/bottom margin or padding.
 */
export async function render4RSheetDataUrl(imageUrl, { showCutGuide = true } = {}) {
  const img = await loadImage(imageUrl);
  const width = 1200; // 4in @ 300 DPI (101.6mm)
  const height = 1800; // 6in @ 300 DPI (152.4mm)
  const halfWidth = width / 2;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Fill both halves edge-to-edge across the entire 1800px height
  ctx.drawImage(img, 0, 0, halfWidth, height);
  ctx.drawImage(img, halfWidth, 0, halfWidth, height);

  if (showCutGuide) {
    ctx.save();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(halfWidth, 0);
    ctx.lineTo(halfWidth, height);
    ctx.stroke();
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}

/**
 * Trigger a direct PNG download with a clean timestamped filename.
 */
export function downloadDataUrl(dataUrl, prefix = 'gsa-photobooth') {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(
    now.getHours()
  )}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${prefix}-${stamp}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
