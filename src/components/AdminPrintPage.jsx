import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Printer,
  RefreshCw,
  CheckCircle2,
  Clock,
  Trash2,
  Download,
  Scissors,
  Wifi,
  WifiOff,
  Info,
  RotateCcw,
  QrCode,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  deletePrintItem,
  fetchPrintQueue,
  subscribePrintQueue,
  updatePrintStatus,
} from '../utils/printQueue';
import { downloadDataUrl, render4RSheetDataUrl } from '../utils/canvasRenderer';
import PrintSheet4R from './PrintSheet4R';

function formatTime(isoString) {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function AdminPrintPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('pending'); // pending | printed | all
  const [showCutGuide, setShowCutGuide] = useState(true);
  const [printingItem, setPrintingItem] = useState(null);
  const [printingSheetUrl, setPrintingSheetUrl] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [showBoothQr, setShowBoothQr] = useState(false);

  const boothUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const loadQueue = useCallback(async () => {
    try {
      setError('');
      const data = await fetchPrintQueue();
      setItems(data);
    } catch (err) {
      setError(err.message || 'Could not load the print queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
    const unsubscribe = subscribePrintQueue(() => {
      loadQueue();
    });

    // Auto-poll every 5s as a safety fallback if WebSocket Realtime is blocked on venue WiFi
    const intervalId = isSupabaseConfigured
      ? setInterval(() => {
          loadQueue();
        }, 5000)
      : null;

    return () => {
      unsubscribe();
      if (intervalId) clearInterval(intervalId);
    };
  }, [loadQueue]);

  const counts = useMemo(() => {
    const pending = items.filter((i) => i.status === 'pending').length;
    const printed = items.filter((i) => i.status === 'printed').length;
    return { pending, printed, all: items.length };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filterStatus === 'all') return items;
    return items.filter((i) => i.status === filterStatus);
  }, [items, filterStatus]);

  const handlePrint4R = async (item) => {
    setPrintingItem(item);
    setPrintingSheetUrl(null);
    setBusyId(item.id);

    // Pre-compose exact 2:3 4R canvas (1200 x 1800 px = 4in x 6in @ 300 DPI)
    let readySheetUrl = null;
    try {
      readySheetUrl = await render4RSheetDataUrl(item.image_url, { showCutGuide });
    } catch {
      // Fallback to direct 2-strip <img> layout if image host blocks CORS canvas export
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = resolve;
        img.src = item.image_url;
      });
    }

    setPrintingSheetUrl(readySheetUrl);

    // Ensure the composed image / DOM portal finishes mounting before triggering print dialog
    await new Promise((resolve) => setTimeout(resolve, 120));

    window.print();

    // Mark as printed automatically if it was pending
    if (item.status === 'pending') {
      try {
        await updatePrintStatus(item.id, 'printed');
        setItems((prev) =>
          prev.map((row) => (row.id === item.id ? { ...row, status: 'printed' } : row))
        );
      } catch {
        // Ignore status update failure; user can still toggle manually
      }
    }

    setBusyId(null);
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'pending' ? 'printed' : 'pending';
    setBusyId(item.id);
    try {
      await updatePrintStatus(item.id, nextStatus);
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      await deletePrintItem(id);
      setItems((prev) => prev.filter((row) => row.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <main className="no-print mx-auto w-full max-w-6xl px-4 py-6 pb-14 sm:px-6">
        {/* Top Header Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-[#f4f7fb] sm:text-3xl">
                Print queue
              </h1>
              {isSupabaseConfigured ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-200">
                  <Wifi className="h-3.5 w-3.5" />
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-200">
                  <WifiOff className="h-3.5 w-3.5" />
                  Local demo mode
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#b8c7dc]">
              Print directly to Epson L3210. Each 4R sheet holds two matching photo strips.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBoothQr(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2c4468] bg-[#15253d] px-3.5 py-2 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
            >
              <QrCode className="h-3.5 w-3.5 text-[#4ba3e3]" />
              <span>Booth QR code</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCutGuide((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
                showCutGuide
                  ? 'border-[#4ba3e3] bg-[#4ba3e3]/15 text-[#f4f7fb]'
                  : 'border-[#223654] bg-[#15253d] text-[#b8c7dc] hover:bg-[#1d314f]'
              }`}
            >
              <Scissors className="h-3.5 w-3.5" />
              <span>Cut guide: {showCutGuide ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={loadQueue}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#223654] bg-[#15253d] px-3.5 py-2 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Setup Guide Banner when Supabase .env is not configured yet */}
        {!isSupabaseConfigured && (
          <div className="mb-5 rounded-lg border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
            <p className="font-semibold text-amber-200">
              Supabase is not connected yet (running in local demo mode on this browser)
            </p>
            <p className="mt-1 text-amber-100/85">
              To sync photos from participant phones automatically: run{' '}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-[#f4f7fb]">
                supabase-setup.sql
              </code>{' '}
              in the Supabase SQL Editor, copy{' '}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-[#f4f7fb]">.env.example</code>{' '}
              to <code className="rounded bg-black/30 px-1.5 py-0.5 text-[#f4f7fb]">.env</code>{' '}
              with your{' '}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-[#f4f7fb]">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-[#f4f7fb]">
                VITE_SUPABASE_ANON_KEY
              </code>
              , then restart <code className="rounded bg-black/30 px-1.5 py-0.5">npm run dev</code>.
            </p>
          </div>
        )}

        {/* Quick Epson L3210 Setting Tip */}
        <div className="voyage-glass mb-6 flex items-start gap-2.5 rounded-lg p-3.5 text-xs leading-relaxed text-[#b8c7dc]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4ba3e3]" />
          <div>
            <span className="font-semibold text-[#f4f7fb]">Epson L3210 print settings:</span> select
            Epson L3210, Paper Size <strong>4×6 in (4R)</strong>, Margins{' '}
            <strong>None</strong>, Scale <strong>100%</strong>, and Paper Type{' '}
            <strong>Photo Paper Glossy</strong>.
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {[
            { id: 'pending', label: 'Pending', count: counts.pending },
            { id: 'printed', label: 'Printed', count: counts.printed },
            { id: 'all', label: 'All', count: counts.all },
          ].map((tab) => {
            const active = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#4ba3e3] bg-[#4ba3e3] text-[#0e1b2e]'
                    : 'border-[#223654] bg-[#15253d] text-[#f4f7fb] hover:bg-[#1d314f]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                    active ? 'bg-[#0e1b2e]/15 text-[#0e1b2e]' : 'bg-[#0e1b2e] text-[#b8c7dc]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200">
            {error}
          </div>
        )}

        {/* Queue Grid */}
        {loading ? (
          <div className="voyage-glass flex flex-col items-center justify-center rounded-xl py-16 text-center">
            <div className="mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#223654] border-t-[#4ba3e3]" />
            <p className="text-sm font-medium text-[#b8c7dc]">Loading print queue...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="voyage-glass flex flex-col items-center justify-center rounded-xl px-6 py-16 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[#223654] bg-[#122136] text-[#4ba3e3]">
              <Printer className="h-5 w-5" />
            </div>
            <p className="font-display text-base font-semibold text-[#f4f7fb]">
              No {filterStatus === 'pending' ? 'pending print jobs' : 'photos'} yet
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#b8c7dc]">
              Once a participant taps <strong>Send to print station (4R)</strong> on their phone,
              their photo strip will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';
              const isBusy = busyId === item.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-[#223654] bg-[#15253d] p-4"
                >
                  {/* Top Meta */}
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-semibold text-[#f4f7fb]">
                        {item.guest_name}
                      </p>
                      <p className="truncate text-xs text-[#b8c7dc]">
                        {item.frame_name}, {formatTime(item.created_at)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        isPending
                          ? 'border-amber-400/25 bg-amber-500/10 text-amber-200'
                          : 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
                      }`}
                    >
                      {isPending ? (
                        <>
                          <Clock className="h-3 w-3" /> Pending
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Printed
                        </>
                      )}
                    </span>
                  </div>

                  {/* Mini 4R Preview (Exact 2:3 / 4x6 in — 2 Identical Strips Side-by-Side) */}
                  <div className="mb-4 flex flex-col items-center rounded-lg border border-[#223654] bg-[#f4f7fb] p-2.5">
                    <div className="relative grid aspect-[2/3] w-40 grid-cols-2 gap-0 overflow-hidden bg-white p-0">
                      <img
                        src={item.image_url}
                        alt={`Strip 1 ${item.guest_name}`}
                        className="m-0 block h-full w-full object-fill p-0"
                      />
                      <img
                        src={item.image_url}
                        alt={`Strip 2 ${item.guest_name}`}
                        className="m-0 block h-full w-full object-fill p-0"
                      />
                      {showCutGuide && (
                        <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-slate-400" />
                      )}
                    </div>
                    <span className="mt-1.5 text-[11px] font-medium text-slate-600">
                      4R preview (4×6 in)
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handlePrint4R(item)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4ba3e3] px-4 py-2.5 text-xs font-semibold text-[#0e1b2e] transition-colors hover:bg-[#5eb0ec] active:bg-[#3e94d3] disabled:opacity-50"
                    >
                      <Printer className="h-4 w-4" />
                      <span>{isBusy ? 'Preparing print...' : 'Print 4R (2 strips)'}</span>
                    </button>

                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleStatus(item)}
                        className="inline-flex items-center justify-center gap-1 rounded-md border border-[#223654] bg-[#122136] py-2 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f] disabled:opacity-50"
                        title={isPending ? 'Mark as printed' : 'Move back to pending'}
                      >
                        {isPending ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                            <span>Done</span>
                          </>
                        ) : (
                          <>
                            <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                            <span>Requeue</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          downloadDataUrl(
                            item.image_url,
                            `voyage-${item.guest_name.toLowerCase().replace(/\s+/g, '-')}`
                          )
                        }
                        className="inline-flex items-center justify-center gap-1 rounded-md border border-[#223654] bg-[#122136] py-2 text-xs font-medium text-[#f4f7fb] transition-colors hover:bg-[#1d314f]"
                        title="Download PNG"
                      >
                        <Download className="h-3.5 w-3.5 text-[#4ba3e3]" />
                        <span>PNG</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center justify-center gap-1 rounded-md border border-[#223654] bg-[#122136] py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/15 disabled:opacity-50"
                        title="Remove from queue"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Hidden on screen, printed at exact 4in x 6in (4R, 1200x1800px / 2:3) with 2 identical strips */}
      <PrintSheet4R
        sheetUrl={printingSheetUrl}
        imageUrl={printingItem?.image_url}
        showCutGuide={showCutGuide}
      />

      {/* QR Code Modal for Booth Entrance (so participants can scan to open Photobooth) */}
      {showBoothQr && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#07101d]/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowBoothQr(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-xl border border-[#223654] bg-[#15253d] p-6 text-center text-[#f4f7fb]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowBoothQr(false)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-md text-[#b8c7dc] transition-colors hover:bg-[#1d314f] hover:text-[#f4f7fb]"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-display text-lg font-semibold text-[#f4f7fb]">
              Photobooth QR link
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#b8c7dc]">
              Ask participants to scan this code to open the photobooth on their phones.
            </p>

            <div className="my-5 inline-block rounded-lg bg-white p-3.5">
              <QRCodeSVG
                value={boothUrl}
                size={200}
                level="M"
                bgColor="#ffffff"
                fgColor="#0e1b2e"
              />
            </div>

            <p className="mb-4 break-all rounded-md border border-[#223654] bg-[#0e1b2e] px-3 py-2 text-xs text-[#b8c7dc]">
              {boothUrl}
            </p>

            <button
              type="button"
              onClick={() => setShowBoothQr(false)}
              className="w-full rounded-lg bg-[#4ba3e3] py-2.5 text-sm font-semibold text-[#0e1b2e] transition-colors hover:bg-[#5eb0ec]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
