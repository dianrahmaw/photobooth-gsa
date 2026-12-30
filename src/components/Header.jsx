import { ArrowLeft, Printer } from 'lucide-react';
import { PaperPlaneIcon } from './PaperPlaneLogo';

export default function Header({ showBack = false, onBack, subtitle, isAdmin = false, onOpenAdmin }) {
  return (
    <header className="no-print sticky top-0 z-30 w-full border-b border-white/10 bg-[#0b192c]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-sky-100 transition hover:bg-white/20 hover:text-white active:scale-95"
              aria-label="Kembali"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-300/25 bg-gradient-to-br from-[#173a6e] to-[#38bdf8]/40 shadow-sm shadow-sky-400/20">
              <PaperPlaneIcon className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
                Gemini Voyage
              </span>
              {subtitle && (
                <p className="hidden text-[11px] font-medium text-sky-200/75 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[11px] font-semibold text-sky-100 transition hover:bg-white/15 active:scale-95"
              title="Buka Monitoring Print Station"
            >
              <Printer className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span className="hidden sm:inline">Print Station</span>
            </button>
          )}

          <span className="rounded-full border border-sky-300/20 bg-white/8 px-3 py-1 text-[11px] font-semibold tracking-wide text-sky-100 backdrop-blur-md">
            GSA
          </span>
        </div>
      </div>
    </header>
  );
}
