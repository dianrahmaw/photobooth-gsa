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
        setName(cleanFileName.slice(0, 28) || 'Frame Custom');
      }
    } catch (err) {
      setError(err.message || 'Gagal memproses file frame.');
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
      setError('Silakan upload gambar frame (PNG transparan / SVG) terlebih dahulu.');
      return;
    }

    const finalName = name.trim() || 'Frame Custom';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060f1c]/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-frame-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/15 bg-gradient-to-b from-[#102544] to-[#0b192c] p-5 text-white shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="custom-frame-title" className="font-display text-lg font-bold text-white">
              Tambah Frame Photo Strip
            </h3>
            <p className="mt-0.5 text-xs text-sky-200/75">
              Upload desain frame buatanmu (PNG transparan / SVG) untuk langsung dipakai otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sky-200/70 transition hover:bg-white/10 hover:text-white"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          {/* Template Guide Helper */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/6 px-3.5 py-2.5">
            <div className="text-[11px] text-sky-100">
              <span className="font-bold text-white">Edit manual di Canva / Figma?</span>
              <p className="text-sky-200/75">
                Ukuran Strip: {stripLayout.width} × {stripLayout.height} px (3 lubang foto 4:3).
              </p>
            </div>
            <button
              type="button"
              onClick={downloadFrameGuideTemplate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/30 bg-[#38bdf8]/15 px-2.5 py-1.5 text-[11px] font-bold text-sky-100 transition hover:bg-[#38bdf8]/25 active:scale-95"
            >
              <Download className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span>Template SVG</span>
            </button>
          </div>

          {/* Upload / Dropzone + Live Preview */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-sky-100">
              Upload File Frame (PNG Transparan / SVG)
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
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
                  isDragging
                    ? 'border-[#38bdf8] bg-[#38bdf8]/15'
                    : 'border-white/20 bg-white/5 hover:border-sky-300/40 hover:bg-white/10'
                }`}
              >
                <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                  <Upload className="h-5 w-5 text-[#38bdf8]" />
                </div>
                <p className="text-xs font-bold text-white">
                  {isProcessing ? 'Memproses gambar...' : 'Klik untuk pilih file atau drag & drop'}
                </p>
                <p className="mt-1 text-[11px] text-sky-200/70">
                  Format PNG (transparan) atau SVG • {stripLayout.width}×{stripLayout.height}px
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/12 bg-white/5 p-4">
                <div
                  className="relative aspect-[5/12] h-56 overflow-hidden rounded-xl border border-white/20 shadow-lg"
                  style={{
                    backgroundImage:
                      'linear-gradient(135deg, #38bdf8 0%, #818cf8 50%, #bae6fd 100%)',
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-[#0b192c]/60">
                    Area Foto
                  </div>
                  <img
                    src={previewUrl}
                    alt="Preview frame custom"
                    className="relative z-10 h-full w-full object-contain"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-100 transition hover:bg-white/15"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Ganti Gambar</span>
                </button>
              </div>
            )}
          </div>

          {/* Frame Name Input */}
          <div>
            <label htmlFor="custom-frame-name" className="mb-1.5 block text-xs font-bold text-sky-100">
              Nama Frame
            </label>
            <input
              id="custom-frame-name"
              type="text"
              maxLength={32}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Gemini Voyage Official"
              className="w-full rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-sm font-medium text-white outline-none transition placeholder:text-sky-200/45 focus:border-[#38bdf8] focus:ring-2 focus:ring-[#38bdf8]/25"
            />
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/15 px-3 py-2.5 text-xs font-medium text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="mt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-xs font-bold text-sky-200/80 transition hover:bg-white/10 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!previewUrl || isProcessing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] px-5 py-2.5 text-xs font-extrabold text-[#0b192c] shadow-sm shadow-sky-400/20 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:from-slate-600 disabled:to-slate-600 disabled:text-slate-300"
            >
              <Check className="h-4 w-4" />
              <span>Simpan & Pakai Frame</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
