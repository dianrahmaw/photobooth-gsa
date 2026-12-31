import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  FlipHorizontal2,
  RefreshCw,
  Timer,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Frame,
  Check,
  Plus,
  Trash2,
} from 'lucide-react';
import { FILTERS, LAYOUTS, TIMER_OPTIONS } from '../constants/photobooth';
import { captureVideoFrame, renderFinalComposite } from '../utils/canvasRenderer';
import CustomFrameModal from './CustomFrameModal';
import { PaperPlaneIcon } from './PaperPlaneLogo';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function CameraPage({
  frames,
  activeFrame,
  setFrameId,
  onAddCustomFrame,
  onDeleteCustomFrame,
  storageWarning,
  filterId,
  setFilterId,
  timerSeconds,
  setTimerSeconds,
  mirrored,
  setMirrored,
  facingMode,
  setFacingMode,
  onCaptureComplete,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const isMountedRef = useRef(true);

  const [cameraStatus, setCameraStatus] = useState('loading'); // loading | ready | error
  const [cameraError, setCameraError] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [showFlash, setShowFlash] = useState(false);
  const [currentShotIndex, setCurrentShotIndex] = useState(0);
  const [takenShots, setTakenShots] = useState([]);
  const [isRendering, setIsRendering] = useState(false);
  const [showCustomFrameModal, setShowCustomFrameModal] = useState(false);

  const activeLayout = LAYOUTS.strip;
  const activeFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (requestedFacingMode) => {
      stopStream();
      setCameraStatus('loading');
      setCameraError('');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraStatus('error');
        setCameraError(
          'Browser ini tidak mendukung akses kamera atau halaman tidak dibuka melalui HTTPS / localhost.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacingMode },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });

        if (!isMountedRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraStatus('ready');
      } catch (err) {
        if (!isMountedRef.current) return;
        setCameraStatus('error');
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setCameraError(
            'Izin kamera ditolak. Mohon izinkan akses kamera pada pengaturan browser lalu coba lagi.'
          );
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setCameraError('Kamera tidak ditemukan pada perangkat ini.');
        } else {
          setCameraError(
            'Gagal membuka kamera. Pastikan tidak ada aplikasi lain yang memakai kamera.'
          );
        }
      }
    },
    [stopStream]
  );

  useEffect(() => {
    isMountedRef.current = true;
    startCamera(facingMode);
    return () => {
      isMountedRef.current = false;
      stopStream();
    };
  }, [facingMode, startCamera, stopStream]);

  const handleSwitchCamera = () => {
    if (isCapturing) return;
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    setMirrored(nextFacing === 'user');
  };

  const triggerFlash = () => {
    setShowFlash(true);
    setTimeout(() => {
      if (isMountedRef.current) setShowFlash(false);
    }, 440);
  };

  const handleStartCapture = async () => {
    if (isCapturing || cameraStatus !== 'ready' || !videoRef.current) return;

    setIsCapturing(true);
    setTakenShots([]);
    const totalShots = activeLayout.shots;
    const capturedList = [];

    try {
      for (let shotIdx = 0; shotIdx < totalShots; shotIdx++) {
        if (!isMountedRef.current) return;
        setCurrentShotIndex(shotIdx + 1);

        for (let sec = timerSeconds; sec >= 1; sec--) {
          if (!isMountedRef.current) return;
          setCountdown(sec);
          await wait(1000);
        }

        if (!isMountedRef.current) return;
        setCountdown(null);
        triggerFlash();

        const slot = activeLayout.slots[shotIdx] || activeLayout.slots[0];
        const shotDataUrl = captureVideoFrame(videoRef.current, {
          targetWidth: slot.width,
          targetHeight: slot.height,
          mirrored,
          filterId,
        });

        capturedList.push(shotDataUrl);
        setTakenShots([...capturedList]);

        if (shotIdx < totalShots - 1) {
          await wait(650);
        }
      }

      if (!isMountedRef.current) return;
      setIsRendering(true);
      await wait(150);

      const finalDataUrl = await renderFinalComposite({
        shots: capturedList,
        layoutId: 'strip',
        frame: activeFrame,
      });

      if (!isMountedRef.current) return;
      onCaptureComplete(finalDataUrl);
    } catch (err) {
      console.error('Gagal memproses foto:', err);
      setCameraError('Terjadi kesalahan saat memproses foto. Silakan coba lagi.');
    } finally {
      if (isMountedRef.current) {
        setIsCapturing(false);
        setCountdown(null);
        setCurrentShotIndex(0);
        setIsRendering(false);
      }
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-4 pb-10 sm:px-6 md:py-6">
      {/* Mobile (<768px): 1 vertical column | Tablet & Desktop (>=768px): 2 side-by-side columns */}
      <div className="flex flex-col gap-5 md:grid md:grid-cols-12 md:items-start md:gap-8">
        {/* LEFT (Desktop) / TOP (Mobile): Live Camera & 3-Slot Strip Progress */}
        <section className="flex flex-col items-center md:col-span-7">
          <div className="w-full max-w-[460px] md:max-w-none">
            {/* Top Camera Toolbar */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMirrored((prev) => !prev)}
                  disabled={isCapturing}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-95 disabled:opacity-50 ${
                    mirrored
                      ? 'border-[#38bdf8]/60 bg-[#38bdf8]/20 text-sky-100'
                      : 'border-white/15 bg-white/8 text-sky-200/80 hover:bg-white/15'
                  }`}
                  title="Flip / Mirror Kamera"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  <span>Mirror</span>
                </button>

                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  disabled={isCapturing}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-sky-100 transition hover:bg-white/15 active:scale-95 disabled:opacity-50"
                  title="Ganti Kamera Depan / Belakang"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{facingMode === 'user' ? 'Depan' : 'Belakang'}</span>
                </button>
              </div>

              {/* Timer toggle */}
              <div className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/8 p-1 backdrop-blur-md">
                <Timer className="ml-1.5 h-3.5 w-3.5 text-sky-200/75" />
                {TIMER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTimerSeconds(opt.value)}
                    disabled={isCapturing}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition disabled:opacity-50 ${
                      timerSeconds === opt.value
                        ? 'bg-[#38bdf8] text-[#0b192c]'
                        : 'text-sky-100/80 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Camera Viewport (4:3 matching strip photo slots) */}
            <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/20 bg-[#07111f] shadow-2xl shadow-[#0b192c]/60">
              {/* Video Feed — playsInline & muted required for iOS Safari */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover transition-transform duration-200"
                style={{
                  transform: mirrored ? 'scaleX(-1)' : 'scaleX(1)',
                  filter: activeFilter.cssFilter,
                }}
              />

              {/* Active Strip Badge */}
              {cameraStatus === 'ready' && (
                <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b192c]/65 px-3 py-1 text-xs font-semibold text-sky-100 backdrop-blur-md">
                    <PaperPlaneIcon className="h-3.5 w-3.5" />
                    <span>Photo Strip • {activeFrame.name}</span>
                  </span>

                  {isCapturing && (
                    <span className="rounded-full bg-[#38bdf8] px-3 py-1 text-xs font-extrabold text-[#0b192c] shadow">
                      Pose {currentShotIndex} / {activeLayout.shots}
                    </span>
                  )}
                </div>
              )}

              {/* Loading State */}
              {cameraStatus === 'loading' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b192c]/90 p-6 text-center text-white">
                  <div className="mb-3 h-9 w-9 animate-spin rounded-full border-3 border-sky-200/20 border-t-[#38bdf8]" />
                  <p className="text-sm font-semibold">Menyiapkan kamera...</p>
                  <p className="mt-1 text-xs text-sky-200/70">
                    Izinkan akses kamera pada popup browser
                  </p>
                </div>
              )}

              {/* Error State */}
              {cameraStatus === 'error' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b192c] p-6 text-center text-white">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-bold">Kamera Tidak Dapat Diakses</p>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-sky-100/75">
                    {cameraError}
                  </p>
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#38bdf8] px-4 py-2 text-xs font-bold text-[#0b192c] transition hover:brightness-110 active:scale-95"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Coba Lagi</span>
                  </button>
                </div>
              )}

              {/* Countdown Overlay */}
              {countdown !== null && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0b192c]/35 backdrop-blur-[2px]">
                  <span
                    key={countdown}
                    className="animate-countdown font-display text-8xl font-bold text-white drop-shadow-[0_4px_28px_rgba(56,189,248,0.65)] sm:text-9xl"
                  >
                    {countdown}
                  </span>
                  <span className="mt-2 rounded-full border border-white/20 bg-[#0b192c]/65 px-3.5 py-1 text-xs font-semibold text-sky-100 backdrop-blur-md">
                    Pose {currentShotIndex} dari {activeLayout.shots}
                  </span>
                </div>
              )}

              {/* Rendering Composite Overlay */}
              {isRendering && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b192c]/80 text-white backdrop-blur-sm">
                  <div className="mb-3 h-8 w-8 animate-spin rounded-full border-3 border-white/20 border-t-[#38bdf8]" />
                  <p className="text-sm font-bold">Menyusun Photo Strip...</p>
                </div>
              )}

              {/* White Flash Overlay */}
              {showFlash && (
                <div className="animate-flash pointer-events-none absolute inset-0 z-20 bg-white" />
              )}
            </div>

            {/* 3-Shot Strip Progress Thumbnails */}
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {[0, 1, 2].map((idx) => {
                const shot = takenShots[idx];
                const isCurrent = isCapturing && currentShotIndex === idx + 1;
                return (
                  <div
                    key={idx}
                    className={`relative aspect-[4/3] overflow-hidden rounded-xl border transition ${
                      shot
                        ? 'border-[#38bdf8]'
                        : isCurrent
                          ? 'border-[#38bdf8] bg-[#38bdf8]/15 ring-2 ring-[#38bdf8]/30'
                          : 'border-dashed border-white/20 bg-white/5'
                    }`}
                  >
                    {shot ? (
                      <>
                        <img
                          src={shot}
                          alt={`Pose ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#38bdf8] text-[#0b192c]">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-sky-200/60">
                        Pose 0{idx + 1}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT (Desktop) / BOTTOM (Mobile): Controls & Capture CTA */}
        <section className="flex flex-col gap-4 md:col-span-5">
          {/* Primary Capture CTA */}
          <div className="order-3 md:order-3">
            <button
              type="button"
              onClick={handleStartCapture}
              disabled={isCapturing || cameraStatus !== 'ready'}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] px-6 py-4 text-base font-extrabold text-[#0b192c] shadow-lg shadow-sky-400/25 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:from-slate-600 disabled:to-slate-600 disabled:text-slate-300 disabled:shadow-none"
            >
              <Camera className="h-5 w-5" />
              <span>
                {isCapturing
                  ? `Mengambil Pose ${currentShotIndex}/${activeLayout.shots}...`
                  : 'Take 3-Photo Strip'}
              </span>
            </button>
          </div>

          {/* 1. Frame Selector (Auto-active default + Custom Upload) */}
          <div className="voyage-glass order-1 rounded-2xl p-4 shadow-lg">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-sky-200 uppercase">
                <Frame className="h-3.5 w-3.5 text-[#38bdf8]" />
                <span>Frame Strip</span>
              </div>
              <button
                type="button"
                disabled={isCapturing}
                onClick={() => setShowCustomFrameModal(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-300/30 bg-[#38bdf8]/15 px-2.5 py-1 text-[11px] font-bold text-sky-100 transition hover:bg-[#38bdf8]/25 active:scale-95 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Frame</span>
              </button>
            </div>

            {storageWarning && (
              <p className="mb-2.5 rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-medium text-amber-200">
                {storageWarning}
              </p>
            )}

            <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 md:grid md:grid-cols-2 md:overflow-visible md:pb-0">
              {frames.map((frame) => {
                const selected = activeFrame.id === frame.id;
                return (
                  <div
                    key={frame.id}
                    className={`relative flex shrink-0 items-center rounded-xl border transition md:shrink ${
                      selected
                        ? 'border-[#38bdf8] bg-[#38bdf8]/15 ring-1 ring-[#38bdf8]/60'
                        : 'border-white/12 bg-white/5 hover:border-white/25 hover:bg-white/10'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isCapturing}
                      onClick={() => setFrameId(frame.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 p-2 text-left active:scale-[0.98] disabled:opacity-50"
                    >
                      <div className="relative h-14 w-9 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#0b192c]">
                        <img
                          src={frame.assets.strip}
                          alt={frame.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 pr-5">
                        <p
                          className={`truncate text-xs font-bold ${
                            selected ? 'text-white' : 'text-sky-100'
                          }`}
                        >
                          {frame.name}
                        </p>
                        <p className="truncate text-[11px] text-sky-200/70">{frame.description}</p>
                      </div>
                    </button>

                    {frame.isCustom && (
                      <button
                        type="button"
                        disabled={isCapturing}
                        onClick={() => onDeleteCustomFrame(frame.id)}
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md text-sky-200/60 transition hover:bg-red-500/20 hover:text-red-300 disabled:opacity-40"
                        title="Hapus frame custom"
                        aria-label={`Hapus ${frame.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Real-Time Filter Selector */}
          <div className="voyage-glass order-2 rounded-2xl p-4 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-sky-200 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#38bdf8]" />
                <span>Filter Real-Time</span>
              </div>
              <span className="text-[11px] font-semibold text-sky-200/70">{activeFilter.name}</span>
            </div>

            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5 md:flex-wrap">
              {FILTERS.map((filter) => {
                const selected = filterId === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    disabled={isCapturing}
                    onClick={() => setFilterId(filter.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-50 ${
                      selected
                        ? 'border-[#38bdf8] bg-[#38bdf8] text-[#0b192c]'
                        : 'border-white/15 bg-white/8 text-sky-100 hover:bg-white/15'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full ring-1 ring-white/30"
                      style={{ background: filter.swatch }}
                    />
                    <span>{filter.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Custom Frame Upload Modal (Strip-only 900x2700, 1:3) */}
      <CustomFrameModal
        isOpen={showCustomFrameModal}
        onClose={() => setShowCustomFrameModal(false)}
        onAddFrame={onAddCustomFrame}
      />
    </main>
  );
}
