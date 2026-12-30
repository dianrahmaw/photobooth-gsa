import { useEffect, useState } from 'react';
import {
  Download,
  QrCode,
  RotateCcw,
  CheckCircle2,
  Smartphone,
  Share2,
  Printer,
  Send,
  AlertCircle,
} from 'lucide-react';
import { downloadDataUrl } from '../utils/canvasRenderer';
import { submitPrintRequest } from '../utils/printQueue';
import { FILTERS } from '../constants/photobooth';
import QrCodeModal from './QrCodeModal';
import { PaperPlaneIcon } from './PaperPlaneLogo';

export default function PreviewPage({ imageDataUrl, activeFrame, filterId, onRetake }) {
  const [downloaded, setDownloaded] = useState(false);
  const [canShareFile, setCanShareFile] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [uploadedStripUrl, setUploadedStripUrl] = useState('');

  // Print request state
  const [showPrintForm, setShowPrintForm] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [isSendingPrint, setIsSendingPrint] = useState(false);
  const [printSentInfo, setPrintSentInfo] = useState(null);
  const [printError, setPrintError] = useState('');

  const activeFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];

  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.canShare === 'function') {
      try {
        const testFile = new File([''], 'test.png', { type: 'image/png' });
        setCanShareFile(navigator.canShare({ files: [testFile] }));
      } catch {
        setCanShareFile(false);
      }
    }
  }, []);

  const handleDownload = () => {
    if (!imageDataUrl) return;
    downloadDataUrl(imageDataUrl, 'gemini-voyage-strip');
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  const handleShareToGallery = async () => {
    if (!imageDataUrl || !navigator.share) return;
    try {
      const response = await fetch(imageDataUrl);
      const blob = await response.blob();
      const file = new File([blob], 'gemini-voyage-photobooth.png', { type: 'image/png' });
      await navigator.share({
        title: 'Gemini Voyage — Google Student Ambassador',
        text: 'Capture the Moment at Gemini Voyage!',
        files: [file],
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const handleSendToPrintStation = async (e) => {
    e.preventDefault();
    if (!imageDataUrl || isSendingPrint) return;

    setIsSendingPrint(true);
    setPrintError('');
    try {
      const res = await submitPrintRequest({
        dataUrl: imageDataUrl,
        guestName: guestName.trim() || 'Tamu Voyage',
        frameName: activeFrame.name,
        existingImageUrl: uploadedStripUrl,
      });
      if (res.mode === 'supabase' && res.item?.image_url) {
        setUploadedStripUrl(res.item.image_url);
      }
      setPrintSentInfo(res);
      setShowPrintForm(false);
    } catch (err) {
      setPrintError(err.message || 'Gagal mengirim ke meja print. Coba lagi.');
    } finally {
      setIsSendingPrint(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-12 sm:px-6 md:py-8">
      <div className="flex flex-col gap-6 md:grid md:grid-cols-12 md:items-center md:gap-10">
        {/* LEFT (Desktop) / TOP (Mobile): Rendered Photo Strip PNG */}
        <section className="flex flex-col items-center md:col-span-6">
          <div className="w-full max-w-[300px] sm:max-w-[340px]">
            <div className="voyage-glass-soft overflow-hidden rounded-3xl p-2.5 shadow-2xl shadow-[#0b192c]/60">
              <img
                src={imageDataUrl}
                alt="Hasil Photo Strip Gemini Voyage"
                className="mx-auto max-h-[65dvh] w-full rounded-2xl object-contain md:max-h-[72vh]"
              />
            </div>

            {/* iOS Safari Fallback Instruction */}
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs font-medium text-sky-200/80">
              <Smartphone className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
              <span>Tekan tahan gambar lalu pilih Simpan ke Foto</span>
            </p>
          </div>
        </section>

        {/* RIGHT (Desktop) / BOTTOM (Mobile): Save to Gallery & Print Station */}
        <section className="flex flex-col gap-4 md:col-span-6">
          <div className="voyage-glass rounded-3xl p-5 shadow-2xl sm:p-6">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-[#38bdf8]/15 px-3 py-1">
              <PaperPlaneIcon className="h-3.5 w-3.5" />
              <span className="text-[11px] font-bold tracking-wider text-sky-100 uppercase">
                Voyage Complete
              </span>
            </div>

            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              Photo Strip Kamu Siap!
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-sky-200/80 sm:text-sm">
              Simpan langsung ke galeri atau kirim ke meja panitia untuk dicetak (kertas 4R isi 2
              strip).
            </p>

            {/* Active selection summary */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/12 bg-white/8 px-2.5 py-1 text-xs font-semibold text-sky-100">
                Photo Strip (3 Foto)
              </span>
              <span className="rounded-lg border border-white/12 bg-white/8 px-2.5 py-1 text-xs font-semibold text-sky-100">
                {activeFrame.name}
              </span>
              <span className="rounded-lg border border-white/12 bg-white/8 px-2.5 py-1 text-xs font-semibold text-sky-100">
                Filter: {activeFilter.name}
              </span>
            </div>

            {/* Print Request Confirmation Banner */}
            {printSentInfo && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-3.5 text-xs text-emerald-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <div>
                  <p className="font-bold text-white">Terkirim ke Meja Print!</p>
                  <p className="mt-0.5 text-emerald-100/85">
                    Atas nama <strong>{printSentInfo.item.guest_name}</strong>. Silakan tunggu
                    panitia mencetak Photo Strip 4R kamu.
                  </p>
                </div>
              </div>
            )}

            {/* Inline Print Name Form */}
            {showPrintForm && !printSentInfo && (
              <form
                onSubmit={handleSendToPrintStation}
                className="mt-4 rounded-2xl border border-sky-300/30 bg-[#0b192c]/65 p-4"
              >
                <label
                  htmlFor="guest-print-name"
                  className="mb-1.5 block text-xs font-bold text-sky-100"
                >
                  Nama Kamu (untuk panggilan meja print)
                </label>
                <input
                  id="guest-print-name"
                  type="text"
                  maxLength={32}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Contoh: Dina / Budi"
                  autoFocus
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white outline-none placeholder:text-sky-200/45 focus:border-[#38bdf8] focus:ring-2 focus:ring-[#38bdf8]/25"
                />

                {printError && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-300">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{printError}</span>
                  </p>
                )}

                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPrintForm(false);
                      setPrintError('');
                    }}
                    className="rounded-xl px-3 py-2 text-xs font-bold text-sky-200/80 hover:bg-white/10"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSendingPrint}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] px-4 py-2 text-xs font-extrabold text-[#0b192c] transition hover:brightness-110 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isSendingPrint ? 'Mengirim...' : 'Kirim ke Meja Print'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] px-5 py-3.5 text-sm font-extrabold text-[#0b192c] shadow-lg shadow-sky-400/25 transition hover:brightness-110 active:scale-[0.98]"
              >
                {downloaded ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Tersimpan di Perangkat!</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Simpan ke Galeri (PNG)</span>
                  </>
                )}
              </button>

              {/* Request Print 4R Button */}
              {!printSentInfo && !showPrintForm && (
                <button
                  type="button"
                  onClick={() => setShowPrintForm(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-300/35 bg-[#38bdf8]/15 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#38bdf8]/25 active:scale-[0.98]"
                >
                  <Printer className="h-4 w-4 text-[#38bdf8]" />
                  <span>Minta Cetak (Print 4R)</span>
                </button>
              )}

              {canShareFile && (
                <button
                  type="button"
                  onClick={handleShareToGallery}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-5 py-3.5 text-sm font-bold text-sky-100 transition hover:bg-white/15 active:scale-[0.98]"
                >
                  <Share2 className="h-4 w-4 text-[#38bdf8]" />
                  <span>Bagikan / Simpan ke Foto</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/15 active:scale-[0.98]"
              >
                <QrCode className="h-4 w-4 text-[#38bdf8]" />
                <span>Tampilkan QR Code</span>
              </button>

              <button
                type="button"
                onClick={onRetake}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-transparent bg-white/5 px-5 py-3.5 text-sm font-bold text-sky-200 transition hover:bg-white/10 hover:text-white active:scale-[0.98]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake (Ambil Ulang)</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* QR Code Modal (Uploads to Supabase Storage & generates scannable QR) */}
      <QrCodeModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        imageDataUrl={imageDataUrl}
        uploadedUrl={uploadedStripUrl}
        onUploaded={setUploadedStripUrl}
      />
    </main>
  );
}
