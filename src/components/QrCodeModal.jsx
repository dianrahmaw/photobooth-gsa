import { useEffect, useState } from 'react';
import { X, QrCode, Copy, Check, AlertCircle, RotateCcw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { isSupabaseConfigured } from '../lib/supabase';
import { uploadStripToStorage } from '../utils/printQueue';

export default function QrCodeModal({
  isOpen,
  onClose,
  imageDataUrl,
  uploadedUrl,
  onUploaded,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const generateQr = async () => {
    if (!imageDataUrl || uploadedUrl) return;
    if (!isSupabaseConfigured) {
      setError('Supabase belum tersambung. Pastikan VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY sudah aktif.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const publicUrl = await uploadStripToStorage(imageDataUrl);
      onUploaded?.(publicUrl);
    } catch (err) {
      setError(err.message || 'Gagal membuat QR Code. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !uploadedUrl) {
      generateQr();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handleCopy = async () => {
    if (!uploadedUrl) return;
    try {
      await navigator.clipboard.writeText(uploadedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060f1c]/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#102544] to-[#0b192c] p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0b192c] via-[#173a6e] to-[#38bdf8]" />

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-sky-200/70 transition hover:bg-white/10 hover:text-white"
          aria-label="Tutup modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-300/25 bg-[#38bdf8]/15 text-[#38bdf8]">
            <QrCode className="h-5 w-5" />
          </div>

          <h3 id="qr-modal-title" className="font-display text-lg font-bold text-white">
            Scan QR Code
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-sky-200/75">
            Scan pakai kamera HP lain untuk langsung membuka & mengunduh Photo Strip ini.
          </p>

          {/* QR Container */}
          <div className="my-5 flex min-h-[212px] w-full flex-col items-center justify-center">
            {loading && (
              <div className="flex h-52 w-52 flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/5 p-4">
                <div className="mb-3 h-8 w-8 animate-spin rounded-full border-3 border-white/20 border-t-[#38bdf8]" />
                <p className="text-xs font-semibold text-sky-100">Membuat QR Code...</p>
                <p className="mt-1 text-[11px] text-sky-200/65">Mengunggah foto ke cloud</p>
              </div>
            )}

            {!loading && error && (
              <div className="flex h-52 w-full flex-col items-center justify-center rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-center">
                <AlertCircle className="mb-2 h-7 w-7 text-red-300" />
                <p className="text-xs leading-relaxed text-red-200">{error}</p>
                <button
                  type="button"
                  onClick={generateQr}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/25"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            )}

            {!loading && !error && uploadedUrl && (
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-2xl bg-white p-3.5 shadow-xl">
                  <QRCodeSVG
                    value={uploadedUrl}
                    size={184}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#0b192c"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-sky-100 transition hover:bg-white/15"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Link Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#38bdf8]" />
                      <span>Salin Link Foto</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] py-3 text-sm font-extrabold text-[#0b192c] transition hover:brightness-110 active:scale-[0.98]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
