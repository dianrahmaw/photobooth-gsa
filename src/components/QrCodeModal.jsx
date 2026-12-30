import { useEffect } from 'react';
import { X, QrCode, CloudUpload } from 'lucide-react';

export default function QrCodeModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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
            QR Code Share
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-sky-200/75">
            Scan QR Code untuk mengunduh Photo Strip yang sama dari HP lain.
          </p>

          {/* Placeholder QR Box */}
          <div className="my-5 flex h-48 w-48 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-300/30 bg-white/5 p-4">
            <CloudUpload className="mb-2 h-8 w-8 text-[#38bdf8]" />
            <span className="rounded-full bg-[#38bdf8]/20 px-2.5 py-0.5 text-[11px] font-bold text-sky-200">
              Segera Hadir (Tahap 2)
            </span>
            <p className="mt-2 text-[11px] leading-snug text-sky-200/75">
              Integrasi upload Cloud Storage (Cloudinary / Firebase) & generator QR Code akan
              dihubungkan di tahap berikutnya.
            </p>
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
