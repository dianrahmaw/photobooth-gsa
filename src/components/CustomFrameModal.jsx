import { useEffect, useRef, useState } from 'react';
import { X, Upload, Download, Check, AlertCircle, ImagePlus } from 'lucide-react';
import { LAYOUTS } from '../constants/photobooth';
import { downloadFrameGuideTemplate, processUploadedFrameFile } from '../utils/customFrames';

export default function CustomFrameModal({ isOpen, onClose, onAddFrame }) {
  const fileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setPreviewUrl('');
      setError('');
      setIsDragging(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const stripLayout = LAYOUTS.strip;

  const handleFileSelected = async (file) => {
    if (!file) return;
    setError('');
    setIsProcessing(true);
    try {
      const processedUrl = await processUploadedFrameFile(file);
      setPreviewUrl(processedUrl);
      if (!name.trim()) {
        const cleanFileName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
        setName(cleanFileName.slice(0, 28) || 'Custom Frame');
      }
    } catch (err) {
      setError(err.message || 'Could not process the frame file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!previewUrl) {
      setError('Please upload a frame image (transparent PNG or SVG) first.');
      return;
    }

    const finalName = name.trim() || 'Custom Frame';
    const newFrame = {
      id: `custom-${Date.now()}`,
      name: finalName,
      description: 'Custom Photo Strip',
      accentColor: '#38bdf8',
      isCustom: true,
      assets: {
        strip: previewUrl,
      },
    };

    onAddFrame(newFrame);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07101d]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-frame-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#223654] bg-[#15253d] p-5 text-[#f4f7fb] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="custom-frame-title" className="font-display text-lg font-semibold text-[#f4f7fb]">
              Add custom frame
            </h3>
            <p className="mt-0.5 text-xs text-[#b8c7dc]">
              Upload a transparent PNG or SVG frame design to use right away.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#b8c7dc] transition-colors hover:bg-[#1d314f] hover:text-[#f4f7fb]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          {/* Template Guide Helper */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#223654] bg-[#122136] px-3.5 py-2.5">
            <div className="text-xs text-[#f4f7fb]">
              <span className="font-semibold">Designing in Canva or Figma?</span>
              <p className="text-[#b8c7dc]">
                Strip size: {stripLayout.width} × {stripLayout.height} px (3 photo slots, 4:3).
              </p>
            </div>
            <button
              type="button"
              onClick={downloadFrameGuideTemplate}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2c4468] bg-[#15253d] px-2.5 py-1.5 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
            >
              <Download className="h-3.5 w-3.5 text-[#4ba3e3]" />
              <span>Download SVG template</span>
            </button>
          </div>

          {/* Upload / Dropzone + Live Preview */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#f4f7fb]">
              Frame file (transparent PNG or SVG)
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/svg+xml,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
                e.target.value = '';
              }}
            />

            {!previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-8 text-center transition-colors ${
                  isDragging
                    ? 'border-[#4ba3e3] bg-[#4ba3e3]/10'
                    : 'border-[#2c4468] bg-[#122136] hover:border-[#4ba3e3]/70 hover:bg-[#1a2d49]'
                }`}
              >
                <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg border border-[#223654] bg-[#15253d]">
                  <Upload className="h-4.5 w-4.5 text-[#4ba3e3]" />
                </div>
                <p className="text-xs font-semibold text-[#f4f7fb]">
                  {isProcessing ? 'Processing image...' : 'Click to choose a file or drag it here'}
                </p>
                <p className="mt-1 text-xs text-[#b8c7dc]">
                  Transparent PNG or SVG ({stripLayout.width} × {stripLayout.height} px)
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-lg border border-[#223654] bg-[#122136] p-4">
                <div className="relative aspect-[1/3] h-60 overflow-hidden rounded-md border border-[#223654] bg-[#1d314f]">
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-[#b8c7dc]">
                    Photo area
                  </div>
                  <img
                    src={previewUrl}
                    alt="Custom frame preview"
                    className="relative z-10 h-full w-full object-contain"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#2c4468] bg-[#15253d] px-3 py-1.5 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Change image</span>
                </button>
              </div>
            )}
          </div>

          {/* Frame Name Input */}
          <div>
            <label htmlFor="custom-frame-name" className="mb-1.5 block text-xs font-semibold text-[#f4f7fb]">
              Frame name
            </label>
            <input
              id="custom-frame-name"
              type="text"
              maxLength={32}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Example: Gemini Voyage Official"
              className="w-full rounded-md border border-[#2c4468] bg-[#0e1b2e] px-3 py-2.5 text-sm text-[#f4f7fb] outline-none placeholder:text-[#7f96b6] focus:border-[#4ba3e3]"
            />
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2.5 text-xs font-medium text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="mt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-4 py-2 text-xs font-medium text-[#b8c7dc] transition-colors hover:bg-[#1d314f] hover:text-[#f4f7fb]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!previewUrl || isProcessing}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#4ba3e3] px-5 py-2 text-xs font-semibold text-[#0e1b2e] transition-colors hover:bg-[#5eb0ec] disabled:cursor-not-allowed disabled:bg-[#223654] disabled:text-[#7f96b6]"
            >
              <Check className="h-4 w-4" />
              <span>Save frame</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
