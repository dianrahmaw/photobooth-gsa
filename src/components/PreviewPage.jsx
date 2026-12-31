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
        text: 'Explore English, Capture Your Journey.',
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
        guestName: guestName.trim() || 'Voyage Guest',
        frameName: activeFrame.name,
        existingImageUrl: uploadedStripUrl,
      });
      if (res.mode === 'supabase' && res.item?.image_url) {
        setUploadedStripUrl(res.item.image_url);
      }
      setPrintSentInfo(res);
      setShowPrintForm(false);
    } catch (err) {
      setPrintError(err.message || 'Could not send to the print station. Please try again.');
    } finally {
      setIsSendingPrint(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-12 sm:px-6 md:py-8">
      <div className="flex flex-col gap-6 md:grid md:grid-cols-12 md:items-center md:gap-10">
        {/* LEFT (Desktop) / TOP (Mobile): Rendered Photo Strip PNG */}
        <section className="flex flex-col items-center md:col-span-6">
          <div className="w-full max-w-[290px] sm:max-w-[320px]">
            <div className="voyage-glass-soft overflow-hidden rounded-xl p-2">
              <img
                src={imageDataUrl}
                alt="Your Gemini Voyage photo strip"
                className="mx-auto max-h-[65dvh] w-full rounded-lg object-contain md:max-h-[72vh]"
              />
            </div>

            {/* iOS Safari Fallback Instruction */}
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[#b8c7dc]">
              <Smartphone className="h-3.5 w-3.5 shrink-0 text-[#4ba3e3]" />
              <span>Press and hold the photo, then choose Save to Photos</span>
            </p>
          </div>
        </section>

        {/* RIGHT (Desktop) / BOTTOM (Mobile): Save to Gallery & Print Station */}
        <section className="flex flex-col gap-4 md:col-span-6">
          <div className="voyage-glass rounded-xl p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold text-[#f8fafc] sm:text-3xl">
              Your Memories Are Ready!
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#c3d1e4]">
              Save your photo strip straight to your device, or send it to the event print station
              for a 4R print (two matching strips).
            </p>

            {/* Active selection summary */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-md border border-[#223859] bg-[#0b1626]/55 px-2.5 py-1 text-xs font-medium text-[#c3d1e4]">
                3 photos
              </span>
              <span className="rounded-md border border-[#223859] bg-[#0b1626]/55 px-2.5 py-1 text-xs font-medium text-[#c3d1e4]">
                {activeFrame.name}
              </span>
              <span className="rounded-md border border-[#223859] bg-[#0b1626]/55 px-2.5 py-1 text-xs font-medium text-[#c3d1e4]">
                {activeFilter.name} filter
              </span>
            </div>

            {/* Print Request Confirmation Banner */}
            {printSentInfo && (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <div>
                  <p className="font-semibold text-[#f4f7fb]">Sent to the print station</p>
                  <p className="mt-0.5 text-emerald-100/85">
                    Under the name <strong>{printSentInfo.item.guest_name}</strong>. Please wait for
                    the team to call your name when your 4R print is ready.
                  </p>
                </div>
              </div>
            )}

            {/* Inline Print Name Form */}
            {showPrintForm && !printSentInfo && (
              <form
                onSubmit={handleSendToPrintStation}
                className="mt-4 rounded-lg border border-[#2c4468] bg-[#0b1626]/65 p-4"
              >
                <label
                  htmlFor="guest-print-name"
                  className="mb-1.5 block text-xs font-semibold text-[#f4f7fb]"
                >
                  Your name (for print pickup)
                </label>
                <input
                  id="guest-print-name"
                  type="text"
                  maxLength={32}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Example: Alex / Maya"
                  autoFocus
                  className="w-full rounded-md border border-[#2c4468] bg-[#0e1b2e] px-3 py-2.5 text-sm text-[#f4f7fb] outline-none placeholder:text-[#7f96b6] focus:border-[#4ba3e3]"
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
                    className="rounded-md px-3 py-2 text-xs font-medium text-[#b8c7dc] transition-colors hover:bg-[#1d314f]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSendingPrint}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#4ba3e3] px-4 py-2 text-xs font-semibold text-[#0b1626] transition-colors hover:bg-[#66b4ec] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isSendingPrint ? 'Sending...' : 'Send to print station'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4ba3e3] px-5 py-3 text-sm font-semibold text-[#0b1626] transition-colors hover:bg-[#66b4ec] active:bg-[#3e94d3]"
              >
                {downloaded ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Saved to device</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download Your Memories</span>
                  </>
                )}
              </button>

              {/* Request Print 4R Button */}
              {!printSentInfo && !showPrintForm && (
                <button
                  type="button"
                  onClick={() => setShowPrintForm(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#2c4468] bg-[#0b1626]/55 px-5 py-3 text-sm font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
                >
                  <Printer className="h-4 w-4 text-[#7dd3fc]" />
                  <span>Send to print station (4R)</span>
                </button>
              )}

              {canShareFile && (
                <button
                  type="button"
                  onClick={handleShareToGallery}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#223859] bg-[#0b1626]/55 px-5 py-3 text-sm font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
                >
                  <Share2 className="h-4 w-4 text-[#7dd3fc]" />
                  <span>Share photo</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#223859] bg-[#0b1626]/55 px-5 py-3 text-sm font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
              >
                <QrCode className="h-4 w-4 text-[#7dd3fc]" />
                <span>Show QR code</span>
              </button>

              <button
                type="button"
                onClick={onRetake}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-[#b8c7dc] transition-colors hover:bg-[#1d314f] hover:text-[#f4f7fb]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake Photo</span>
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
