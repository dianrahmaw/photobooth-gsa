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
      setError('Supabase is not connected yet. Check that VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are active.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const publicUrl = await uploadStripToStorage(imageDataUrl);
      onUploaded?.(publicUrl);
    } catch (err) {
      setError(err.message || 'Could not generate QR code. Please try again.');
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07101d]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-xl border border-[#223654] bg-[#15253d] p-6 text-[#f4f7fb]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-md text-[#b8c7dc] transition-colors hover:bg-[#1d314f] hover:text-[#f4f7fb]"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#223654] bg-[#122136] text-[#4ba3e3]">
            <QrCode className="h-5 w-5" />
          </div>

          <h3 id="qr-modal-title" className="font-display text-lg font-semibold text-[#f4f7fb]">
            Scan QR code
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#b8c7dc]">
            Scan with another phone camera to open and save this photo strip.
          </p>

          {/* QR Container */}
          <div className="my-5 flex min-h-[212px] w-full flex-col items-center justify-center">
            {loading && (
              <div className="flex h-52 w-52 flex-col items-center justify-center rounded-lg border border-[#223654] bg-[#122136] p-4">
                <div className="mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#223654] border-t-[#4ba3e3]" />
                <p className="text-xs font-medium text-[#f4f7fb]">Generating QR code...</p>
                <p className="mt-1 text-xs text-[#b8c7dc]">Uploading photo</p>
              </div>
            )}

            {!loading && error && (
              <div className="flex h-52 w-full flex-col items-center justify-center rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-center">
                <AlertCircle className="mb-2 h-6 w-6 text-red-300" />
                <p className="text-xs leading-relaxed text-red-200">{error}</p>
                <button
                  type="button"
                  onClick={generateQr}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#2c4468] bg-[#15253d] px-3 py-1.5 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Try again</span>
                </button>
              </div>
            )}

            {!loading && !error && uploadedUrl && (
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-lg bg-white p-3">
                  <QRCodeSVG
                    value={uploadedUrl}
                    size={184}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#0e1b2e"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#2c4468] bg-[#122136] px-3.5 py-2 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Link copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#4ba3e3]" />
                      <span>Copy photo link</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-[#4ba3e3] py-2.5 text-sm font-semibold text-[#0e1b2e] transition-colors hover:bg-[#5eb0ec]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
