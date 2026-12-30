/**
 * Hidden on screen, rendered at exact 4R (4in x 6in) size when printing to Epson L3210.
 * Places 2 identical Photo Strips side-by-side (each 2in x 6in) for easy middle cut.
 */
export default function PrintSheet4R({ imageUrl, showCutGuide = true }) {
  if (!imageUrl) return null;

  return (
    <div id="print-sheet-4r" aria-hidden="true">
      <div className="print-strip-slot">
        <img src={imageUrl} alt="" className="print-strip-img" />
      </div>
      {showCutGuide && <div className="print-cut-guide" />}
      <div className="print-strip-slot">
        <img src={imageUrl} alt="" className="print-strip-img" />
      </div>
    </div>
  );
}
