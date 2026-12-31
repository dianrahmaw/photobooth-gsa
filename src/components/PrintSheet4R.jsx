import { createPortal } from 'react-dom';

/**
 * Hidden on screen, portaled directly onto <body> so @media print can hide every other element
 * with `display: none !important` and print at exact 4R (4in x 6in / 101.6mm x 152.4mm).
 * Uses the composed 1200x1800px (exact 2:3) sheet URL when available, or falls back to 2x 2in x 6in strips.
 */
export default function PrintSheet4R({ sheetUrl, imageUrl, showCutGuide = true }) {
  if ((!sheetUrl && !imageUrl) || typeof document === 'undefined') return null;

  return createPortal(
    <div id="print-sheet-4r" aria-hidden="true">
      {sheetUrl ? (
        <img src={sheetUrl} alt="" className="print-sheet-img" />
      ) : (
        <div className="print-strip-row">
          <div className="print-strip-slot">
            <img src={imageUrl} alt="" className="print-strip-img" />
          </div>
          {showCutGuide && <div className="print-cut-guide" />}
          <div className="print-strip-slot">
            <img src={imageUrl} alt="" className="print-strip-img" />
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
