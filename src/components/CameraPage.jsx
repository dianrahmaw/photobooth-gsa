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
          'This browser does not support camera access, or the page is not served over HTTPS / localhost.'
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
            'Camera access was denied. Please allow camera permission in your browser settings and try again.'
          );
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setCameraError('No camera was found on this device.');
        } else {
          setCameraError(
            'Could not open the camera. Make sure no other app is currently using it.'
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
      console.error('Failed to process photos:', err);
      setCameraError('Something went wrong while creating your photo strip. Please try again.');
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
    <main className="mx-auto w-full max-w-5xl px-4 py-5 pb-10 sm:px-6 md:py-6">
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
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors disabled:opacity-50 ${
                    mirrored
                      ? 'border-[#4ba3e3] bg-[#4ba3e3]/15 text-[#f4f7fb]'
                      : 'border-[#223654] bg-[#15253d] text-[#b8c7dc] hover:bg-[#1d314f]'
                  }`}
                  title="Mirror camera"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  <span>Mirror</span>
                </button>

                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  disabled={isCapturing}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#223654] bg-[#15253d] px-3 py-2 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f] disabled:opacity-50"
                  title="Switch front or rear camera"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{facingMode === 'user' ? 'Front' : 'Rear'}</span>
                </button>
              </div>

              {/* Timer toggle */}
              <div className="inline-flex items-center gap-1 rounded-md border border-[#223654] bg-[#15253d] p-1">
                <Timer className="ml-1.5 h-3.5 w-3.5 text-[#b8c7dc]" />
                {TIMER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTimerSeconds(opt.value)}
                    disabled={isCapturing}
                    className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
                      timerSeconds === opt.value
                        ? 'bg-[#4ba3e3] text-[#0e1b2e]'
                        : 'text-[#b8c7dc] hover:bg-[#1d314f]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Camera Viewport (4:3 matching strip photo slots) */}
            <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#223654] bg-[#0a1424]">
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
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#0e1b2e]/80 px-2.5 py-1 text-xs font-medium text-[#f4f7fb]">
                    <Frame className="h-3.5 w-3.5 text-[#7dd3fc]" />
                    <span>{activeFrame.name}</span>
                  </span>

                  {isCapturing && (
                    <span className="rounded-md bg-[#4ba3e3] px-2.5 py-1 text-xs font-semibold text-[#0e1b2e]">
                      Pose {currentShotIndex} of {activeLayout.shots}
                    </span>
                  )}
                </div>
              )}

              {/* Loading State */}
              {cameraStatus === 'loading' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0e1b2e] p-6 text-center text-[#f4f7fb]">
                  <div className="mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#223654] border-t-[#4ba3e3]" />
                  <p className="text-sm font-medium">Starting camera...</p>
                  <p className="mt-1 text-xs text-[#b8c7dc]">
                    Allow camera access to begin your photo journey.
                  </p>
                </div>
              )}

              {/* Error State */}
              {cameraStatus === 'error' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0e1b2e] p-6 text-center text-[#f4f7fb]">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-red-400/25 bg-red-500/10 text-red-300">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold">Camera unavailable</p>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#b8c7dc]">
                    {cameraError}
                  </p>
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#4ba3e3] px-4 py-2 text-xs font-semibold text-[#0e1b2e] transition-colors hover:bg-[#5eb0ec]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try again</span>
                  </button>
                </div>
              )}

              {/* Countdown Overlay */}
              {countdown !== null && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0e1b2e]/45">
                  <span
                    key={countdown}
                    className="animate-countdown font-display text-8xl font-bold text-[#f4f7fb] sm:text-9xl"
                  >
                    {countdown}
                  </span>
                  <span className="mt-2 rounded-md border border-white/15 bg-[#0e1b2e]/80 px-3 py-1 text-xs font-medium text-[#f4f7fb]">
                    Pose {currentShotIndex} of {activeLayout.shots}
                  </span>
                </div>
              )}

              {/* Rendering Composite Overlay */}
              {isRendering && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0e1b2e]/85 text-[#f4f7fb]">
                  <div className="mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#223654] border-t-[#4ba3e3]" />
                  <p className="text-sm font-medium">Creating your photo strip...</p>
                </div>
              )}

              {/* White Flash Overlay */}
              {showFlash && (
                <div className="animate-flash pointer-events-none absolute inset-0 z-20 bg-white" />
              )}
            </div>

            {/* 3-Shot Strip Progress Thumbnails */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((idx) => {
                const shot = takenShots[idx];
                const isCurrent = isCapturing && currentShotIndex === idx + 1;
                return (
                  <div
                    key={idx}
                    className={`relative aspect-[4/3] overflow-hidden rounded-lg border transition-colors ${
                      shot
                        ? 'border-[#4ba3e3]'
                        : isCurrent
                          ? 'border-[#4ba3e3] bg-[#4ba3e3]/10'
                          : 'border-dashed border-[#2c4468] bg-[#15253d]'
                    }`}
                  >
                    {shot ? (
                      <>
                        <img
                          src={shot}
                          alt={`Pose ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-[#4ba3e3] text-[#0e1b2e]">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#9cb0cb]">
                        Pose {idx + 1}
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
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4ba3e3] px-6 py-3.5 text-sm font-semibold text-[#0e1b2e] transition-colors hover:bg-[#5eb0ec] active:bg-[#3e94d3] disabled:cursor-not-allowed disabled:bg-[#223654] disabled:text-[#7f96b6]"
            >
              <Camera className="h-4.5 w-4.5" />
              <span>
                {isCapturing
                  ? `Capturing pose ${currentShotIndex}/${activeLayout.shots}...`
                  : 'Capture Your Moment'}
              </span>
            </button>
          </div>

          {/* 1. Frame Selector (Auto-active default + Custom Upload) */}
          <div className="voyage-glass rounded-lg p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#f4f7fb]">
                <Frame className="h-4 w-4 text-[#4ba3e3]" />
                <span>Choose Your Frame</span>
              </div>
              <button
                type="button"
                disabled={isCapturing}
                onClick={() => setShowCustomFrameModal(true)}
                className="inline-flex items-center gap-1 rounded-md border border-[#2c4468] bg-[#122136] px-2.5 py-1.5 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add frame</span>
              </button>
            </div>

            {storageWarning && (
              <p className="mb-2.5 rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-200">
                {storageWarning}
              </p>
            )}

            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-2 md:overflow-visible md:pb-0">
              {frames.map((frame) => {
                const selected = activeFrame.id === frame.id;
                return (
                  <div
                    key={frame.id}
                    className={`relative flex shrink-0 items-center rounded-md border transition-colors md:shrink ${
                      selected
                        ? 'border-[#4ba3e3] bg-[#4ba3e3]/12'
                        : 'border-[#223654] bg-[#122136] hover:border-[#34507a] hover:bg-[#1a2d49]'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isCapturing}
                      onClick={() => setFrameId(frame.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 p-2 text-left disabled:opacity-50"
                    >
                      <div className="relative h-14 w-8 shrink-0 overflow-hidden rounded border border-[#223654] bg-[#0e1b2e]">
                        <img
                          src={frame.assets.strip}
                          alt={frame.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 pr-5">
                        <p className="truncate text-xs font-semibold text-[#f4f7fb]">
                          {frame.name}
                        </p>
                        <p className="truncate text-[11px] text-[#b8c7dc]">{frame.description}</p>
                      </div>
                    </button>

                    {frame.isCustom && (
                      <button
                        type="button"
                        disabled={isCapturing}
                        onClick={() => onDeleteCustomFrame(frame.id)}
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded text-[#9cb0cb] transition-colors hover:bg-red-500/15 hover:text-red-300 disabled:opacity-40"
                        title="Delete custom frame"
                        aria-label={`Delete ${frame.name}`}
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
          <div className="voyage-glass rounded-lg p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#f4f7fb]">
                <Sparkles className="h-4 w-4 text-[#4ba3e3]" />
                <span>Filter</span>
              </div>
              <span className="text-xs text-[#b8c7dc]">{activeFilter.name}</span>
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
                    className={`inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors disabled:opacity-50 ${
                      selected
                        ? 'border-[#4ba3e3] bg-[#4ba3e3] text-[#0e1b2e]'
                        : 'border-[#223654] bg-[#122136] text-[#f4f7fb] hover:bg-[#1a2d49]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/25"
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
