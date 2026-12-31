import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import CameraPage from './components/CameraPage';
import PreviewPage from './components/PreviewPage';
import AdminPrintPage from './components/AdminPrintPage';
import { VoyageBackgroundDecor } from './components/PaperPlaneLogo';
import { FRAMES } from './constants/photobooth';
import { loadCustomFrames, saveCustomFrames } from './utils/customFrames';

function isAdminUrl() {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return path === '/admin' || path === '/print' || params.get('admin') === '1';
}

export default function App() {
  // Views: 'landing' | 'camera' | 'preview' | 'admin'
  const [view, setView] = useState(() => (isAdminUrl() ? 'admin' : 'landing'));

  // User-uploaded custom strip frames (persisted in localStorage)
  const [customFrames, setCustomFrames] = useState(() => loadCustomFrames());
  const [storageWarning, setStorageWarning] = useState('');

  // Auto-select latest custom frame if present, otherwise default Gemini Voyage strip frame
  const [frameId, setFrameId] = useState(() => {
    const saved = loadCustomFrames();
    return saved.length > 0 ? saved[saved.length - 1].id : FRAMES[0].id;
  });

  // Persisted camera preferences (preserved across Retake)
  const [filterId, setFilterId] = useState('normal');
  const [timerSeconds, setTimerSeconds] = useState(3);
  const [facingMode, setFacingMode] = useState('user');
  const [mirrored, setMirrored] = useState(true);

  // Final composited PNG data URL
  const [capturedImage, setCapturedImage] = useState(null);

  useEffect(() => {
    const handlePopState = () => {
      setView(isAdminUrl() ? 'admin' : 'landing');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const allFrames = useMemo(() => [...FRAMES, ...customFrames], [customFrames]);

  const activeFrame = useMemo(
    () => allFrames.find((f) => f.id === frameId) || FRAMES[0],
    [allFrames, frameId]
  );

  const handleAddCustomFrame = (newFrame) => {
    const nextList = [...customFrames, newFrame];
    setCustomFrames(nextList);
    const res = saveCustomFrames(nextList);
    setStorageWarning(res.ok ? '' : res.error || '');
    setFrameId(newFrame.id);
  };

  const handleDeleteCustomFrame = (idToDelete) => {
    const nextList = customFrames.filter((f) => f.id !== idToDelete);
    setCustomFrames(nextList);
    saveCustomFrames(nextList);
    setStorageWarning('');

    if (frameId === idToDelete) {
      setFrameId(FRAMES[0].id);
    }
  };

  const handleCaptureComplete = (dataUrl) => {
    setCapturedImage(dataUrl);
    setView('preview');
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setView('camera');
  };

  const handleBack = () => {
    if (view === 'preview') {
      handleRetake();
    } else if (view === 'admin') {
      window.history.pushState({}, '', '/');
      setView('landing');
    } else if (view === 'camera') {
      setView('landing');
    }
  };

  return (
    <div className="bg-voyage-deep relative min-h-dvh overflow-x-clip text-[#f4f7fb]">
      <div className="no-print">
        <VoyageBackgroundDecor />
      </div>

      <Header
        showBack={view !== 'landing'}
        onBack={handleBack}
        subtitle={
          view === 'admin'
            ? '4R print station'
            : view === 'camera'
              ? 'Three-pose photo strip'
              : view === 'preview'
                ? 'Save or send to print'
                : 'Explore English, Capture Your Journey.'
        }
      />

      {view === 'landing' && (
        <LandingPage onStart={() => setView('camera')} activeFrame={activeFrame} />
      )}

      {view === 'camera' && (
        <CameraPage
          frames={allFrames}
          activeFrame={activeFrame}
          setFrameId={setFrameId}
          onAddCustomFrame={handleAddCustomFrame}
          onDeleteCustomFrame={handleDeleteCustomFrame}
          storageWarning={storageWarning}
          filterId={filterId}
          setFilterId={setFilterId}
          timerSeconds={timerSeconds}
          setTimerSeconds={setTimerSeconds}
          mirrored={mirrored}
          setMirrored={setMirrored}
          facingMode={facingMode}
          setFacingMode={setFacingMode}
          onCaptureComplete={handleCaptureComplete}
        />
      )}

      {view === 'preview' && capturedImage && (
        <PreviewPage
          imageDataUrl={capturedImage}
          activeFrame={activeFrame}
          filterId={filterId}
          onRetake={handleRetake}
        />
      )}

      {view === 'admin' && <AdminPrintPage />}

      <footer className="no-print border-t border-white/15 bg-[#0b192c]/78 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-[#a6c4ea] sm:flex-row sm:px-6 sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="inline-flex items-center gap-0.5" aria-hidden="true">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#EA4335]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#FBBC05]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" />
            </span>
            <span className="font-display font-semibold text-[#f8fafc]">Gemini Voyage</span>
            <span className="text-white/25" aria-hidden="true">|</span>
            <span>Google Student Ambassador</span>
            <span className="text-white/25" aria-hidden="true">|</span>
            <span className="text-[#bae6fd]">Batch 2 · 2026</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-[#7dd3fc]">Together, we rise further.</span>
            <span className="text-white/25" aria-hidden="true">|</span>
            <span>Made with Gemini Canvas.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
