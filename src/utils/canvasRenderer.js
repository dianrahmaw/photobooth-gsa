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

  // Draw each captured shot into its designated slot
  const shotImages = await Promise.all(shots.map((src) => loadImage(src)));

  layout.slots.forEach((slot, idx) => {
    const img = shotImages[idx];
    if (!img) return;

    // Cover-fit image inside slot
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
  });

  // Draw frame overlay on top (SVG or PNG from public/frames/)
  const frameAssetUrl = frame.assets[layout.id];
  if (frameAssetUrl) {
    const frameImg = await loadImage(frameAssetUrl);
    ctx.drawImage(frameImg, 0, 0, layout.width, layout.height);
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
