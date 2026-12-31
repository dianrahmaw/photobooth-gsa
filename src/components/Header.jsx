import { ArrowLeft } from 'lucide-react';

export default function Header({ showBack = false, onBack, subtitle }) {
  return (
    <header className="no-print sticky top-0 z-30 w-full border-b border-white/12 bg-[#0b192c]/78 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#f4f7fb] transition-colors hover:bg-white/10"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          <div className="flex min-w-0 items-center gap-2.5">
            {/* Text-based GSA identity with subtle Google-inspired color dots (no official logo) */}
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#EA4335]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#FBBC05]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" />
              </span>
              <span className="text-xs font-medium text-[#dbeafe]">
                Google Student Ambassador
              </span>
              <span className="text-white/25" aria-hidden="true">|</span>
            </div>

            <div className="leading-tight">
              <span className="font-display text-sm font-semibold text-[#f8fafc] sm:text-base">
                Gemini Voyage
              </span>
              {subtitle && (
                <p className="hidden truncate text-[11px] text-[#9ec5f8] md:block">{subtitle}</p>
              )}
            </div>
          </div>
        </div>

        {/* Clean text-based batch identity pill on the right */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-[#e0f2fe] sm:inline-flex">
            Batch 2 · 2026
          </span>
          <span className="rounded-full bg-[#f8fafc] px-3 py-1 text-[11px] font-semibold text-[#0a1833]">
            Gemini Canvas
          </span>
        </div>
      </div>
    </header>
  );
}
