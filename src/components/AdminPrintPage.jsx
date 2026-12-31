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
    return new Date(isoString).toLocaleTimeString('id-ID', {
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
      setError(err.message || 'Gagal memuat antrean cetak.');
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
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Print Station — Monitoring
              </h1>
              {isSupabaseConfigured ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-200">
                  <Wifi className="h-3.5 w-3.5" />
                  Supabase Realtime Aktif
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200">
                  <WifiOff className="h-3.5 w-3.5" />
                  Mode Simulasi Lokal
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-sky-200/75 sm:text-sm">
              Cetak langsung ke Epson L3210 • 1 kertas 4R otomatis berisi 2 strip identik.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBoothQr(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300/35 bg-[#38bdf8]/15 px-3.5 py-2 text-xs font-bold text-sky-100 transition hover:bg-[#38bdf8]/25 active:scale-95"
            >
              <QrCode className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span>QR Booth Peserta</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCutGuide((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                showCutGuide
                  ? 'border-[#38bdf8]/60 bg-[#38bdf8]/20 text-sky-100'
                  : 'border-white/15 bg-white/8 text-sky-200/75 hover:bg-white/15'
              }`}
            >
              <Scissors className="h-3.5 w-3.5" />
              <span>Garis Potong: {showCutGuide ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={loadQueue}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-bold text-sky-100 transition hover:bg-white/15 active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Setup Guide Banner when Supabase .env is not configured yet */}
        {!isSupabaseConfigured && (
          <div className="mb-6 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
            <p className="font-bold text-amber-200">
              Supabase belum tersambung (saat ini pakai Mode Simulasi Lokal di browser ini saja)
            </p>
            <p className="mt-1 text-amber-100/85">
              Agar foto dari HP peserta masuk otomatis ke laptop ini: 1) Jalankan file{' '}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-sky-200">
                supabase-setup.sql
              </code>{' '}
              di Supabase SQL Editor, 2) Salin{' '}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-sky-200">.env.example</code>{' '}
              menjadi <code className="rounded bg-black/30 px-1.5 py-0.5 text-sky-200">.env</code>{' '}
              lalu isi{' '}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-sky-200">
                VITE_SUPABASE_URL
              </code>{' '}
              &{' '}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-sky-200">
                VITE_SUPABASE_ANON_KEY
              </code>
              , lalu restart <code className="rounded bg-black/30 px-1.5 py-0.5">npm run dev</code>
              .
            </p>
          </div>
        )}

        {/* Quick Epson L3210 Setting Tip */}
        <div className="voyage-glass-soft mb-6 flex items-start gap-3 rounded-2xl p-4 text-xs text-sky-100/90">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
          <div>
            <span className="font-bold text-white">Setting Cetak Epson L3210 (Sekali Atur):</span>{' '}
            Saat dialog Print muncul, pilih printer <strong>Epson L3210</strong> → Paper Size:{' '}
            <strong>4×6 in (4R)</strong> → Margins: <strong>None</strong> → Scale:{' '}
            <strong>100%</strong> → Paper Type: <strong>Photo Paper Glossy</strong>.
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {[
            { id: 'pending', label: 'Menunggu Cetak', count: counts.pending },
            { id: 'printed', label: 'Sudah Dicetak', count: counts.printed },
            { id: 'all', label: 'Semua', count: counts.all },
          ].map((tab) => {
            const active = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-[#38bdf8] bg-[#38bdf8] text-[#0b192c]'
                    : 'border-white/15 bg-white/8 text-sky-100 hover:bg-white/15'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                    active ? 'bg-[#0b192c]/15 text-[#0b192c]' : 'bg-white/12 text-sky-100'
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
          <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-xs font-medium text-red-200">
            {error}
          </div>
        )}

        {/* Queue Grid */}
        {loading ? (
          <div className="voyage-glass flex flex-col items-center justify-center rounded-3xl py-16 text-center">
            <div className="mb-3 h-8 w-8 animate-spin rounded-full border-3 border-white/20 border-t-[#38bdf8]" />
            <p className="text-sm font-semibold text-sky-100">Memuat antrean cetak...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="voyage-glass flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/8 text-[#38bdf8]">
              <Printer className="h-6 w-6" />
            </div>
            <p className="font-display text-base font-bold text-white">
              Belum ada antrean {filterStatus === 'pending' ? 'menunggu cetak' : 'foto'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-sky-200/75">
              Begitu peserta menekan tombol <strong>&ldquo;Minta Cetak (Print 4R)&rdquo;</strong> di
              HP mereka, fotonya akan langsung muncul di sini secara otomatis.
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
                  className="voyage-glass flex flex-col justify-between rounded-2xl p-4 shadow-lg"
                >
                  {/* Top Meta */}
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-white">
                        {item.guest_name}
                      </p>
                      <p className="truncate text-[11px] text-sky-200/75">
                        {item.frame_name} • {formatTime(item.created_at)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                        isPending
                          ? 'bg-amber-400/20 text-amber-200'
                          : 'bg-emerald-400/20 text-emerald-200'
                      }`}
                    >
                      {isPending ? (
                        <>
                          <Clock className="h-3 w-3" /> Menunggu
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Tercetak
                        </>
                      )}
                    </span>
                  </div>

                  {/* Mini 4R Preview (Exact 2:3 / 100×150mm — 2 Identical Strips Side-by-Side) */}
                  <div className="mb-4 flex flex-col items-center rounded-xl border border-white/12 bg-white/95 p-2.5 shadow-inner">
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
                    <span className="mt-1.5 text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                      Preview 4R • 2 Strip Identik (4×6 in)
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handlePrint4R(item)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] px-4 py-2.5 text-xs font-extrabold text-[#0b192c] shadow-md shadow-sky-400/20 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
                    >
                      <Printer className="h-4 w-4" />
                      <span>{isBusy ? 'Menyiapkan Cetak...' : 'Print 4R (2 Strip)'}</span>
                    </button>

                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleStatus(item)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/8 py-2 text-[11px] font-semibold text-sky-100 transition hover:bg-white/15 disabled:opacity-50"
                        title={isPending ? 'Tandai Sudah Dicetak' : 'Kembalikan ke Menunggu'}
                      >
                        {isPending ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                            <span>Selesai</span>
                          </>
                        ) : (
                          <>
                            <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                            <span>Ulang</span>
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
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/8 py-2 text-[11px] font-semibold text-sky-100 transition hover:bg-white/15"
                        title="Download PNG"
                      >
                        <Download className="h-3.5 w-3.5 text-[#38bdf8]" />
                        <span>PNG</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/8 py-2 text-[11px] font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                        title="Hapus dari antrean"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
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
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#060f1c]/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowBoothQr(false)}
        >
          <div
            className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#102544] to-[#0b192c] p-6 text-center text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowBoothQr(false)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-sky-200/70 transition hover:bg-white/10 hover:text-white"
              aria-label="Tutup"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-display text-lg font-bold text-white">QR Link Photobooth</h3>
            <p className="mt-1 text-xs text-sky-200/75">
              Arahkan peserta untuk scan QR ini agar langsung masuk ke web Photobooth di HP mereka.
            </p>

            <div className="my-5 inline-block rounded-2xl bg-white p-4 shadow-xl">
              <QRCodeSVG
                value={boothUrl}
                size={200}
                level="M"
                bgColor="#ffffff"
                fgColor="#0b192c"
              />
            </div>

            <p className="mb-4 break-all rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-medium text-sky-200">
              {boothUrl}
            </p>

            <button
              type="button"
              onClick={() => setShowBoothQr(false)}
              className="w-full rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] py-3 text-sm font-extrabold text-[#0b192c] transition hover:brightness-110"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );
}
