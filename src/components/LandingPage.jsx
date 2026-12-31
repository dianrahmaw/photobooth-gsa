import { Camera, Sparkles, ArrowRight } from 'lucide-react';
import { PaperPlaneIcon } from './PaperPlaneLogo';

export default function LandingPage({ onStart, activeFrame }) {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-5xl flex-col items-center justify-center px-4 py-10 sm:px-6 md:py-14">
      <div className="grid w-full items-center gap-10 md:grid-cols-12 md:gap-12">
        {/* Left: Editorial Gen-Z Voyage Hero */}
        <div className="flex flex-col items-center text-center md:col-span-7 md:items-start md:text-left">
          {/* Floating Paper Plane Pill */}
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-sky-300/25 bg-white/10 px-4 py-1.5 backdrop-blur-md">
            <PaperPlaneIcon className="h-4 w-4" />
            <span className="text-xs font-semibold tracking-[0.18em] text-sky-200 uppercase">
              Capture the Moment
            </span>
          </div>

          {/* Event Title: Gemini Voyage */}
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl sm:leading-[1.06]">
            Gemini{' '}
            <span className="bg-gradient-to-r from-[#e0f2fe] via-[#7dd3fc] to-[#38bdf8] bg-clip-text text-transparent">
              Voyage
            </span>
          </h1>

          {/* Subtitle: Google Student Ambassador */}
          <p className="mt-2.5 text-sm font-semibold tracking-[0.16em] text-sky-200/90 uppercase sm:text-base">
            Google Student Ambassador
          </p>

          {/* Chill Gen-Z Copy */}
          <p className="mt-5 max-w-md text-sm leading-relaxed text-sky-100/80 sm:text-base">
            Siap mulai perjalananmu? Langsung ambil 3 pose terbaikmu dalam satu Photo Strip
            eksklusif Gemini Voyage, lalu simpan ke galeri dalam hitungan detik.
          </p>

          {/* Primary CTA */}
          <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto md:items-start">
            <button
              type="button"
              onClick={onStart}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] px-7 py-4 text-base font-bold text-[#0b192c] shadow-lg shadow-sky-400/30 transition hover:brightness-110 active:scale-[0.98] sm:w-auto"
            >
              <Camera className="h-5 w-5" />
              <span>Mulai Photobooth</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <p className="text-xs font-medium text-sky-200/75 sm:text-sm">
              Izinkan akses kamera untuk mulai berfoto
            </p>
          </div>

          {/* Minimalist Voyage Tags */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#38bdf8]" />
              3-Shot Photo Strip
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-md">
              Frame Otomatis Siap Pakai
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-md">
              Filter Real-Time
            </span>
          </div>
        </div>

        {/* Right: Floating Origami Paper Plane + Aesthetic Strip Preview */}
        <div className="relative flex justify-center md:col-span-5">
          {/* Decorative floating paper plane */}
          <div className="animate-plane-float pointer-events-none absolute -right-2 -top-6 z-20 hidden sm:block">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-300/30 bg-[#0b192c]/60 shadow-xl shadow-sky-400/20 backdrop-blur-xl">
              <PaperPlaneIcon className="h-10 w-10" />
            </div>
          </div>

          {/* Soft sky aura */}
          <div
            className="absolute inset-4 -z-10 rounded-full bg-[#38bdf8]/25 blur-3xl"
            aria-hidden="true"
          />

          {/* Photo Strip Showcase Card */}
          <div className="voyage-glass-soft relative w-[196px] rotate-2 rounded-3xl p-2.5 shadow-2xl shadow-[#0b192c]/60 transition duration-500 hover:rotate-0 sm:w-[210px]">
            <div className="relative aspect-[1/3] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-sky-200/30 via-blue-300/20 to-sky-100/30">
              {/* Subtle placeholder mood behind 3 slots */}
              <div className="absolute inset-0 flex flex-col justify-between px-[4.7%] pt-[30%] pb-[46%] text-center opacity-70">
                <div className="flex h-[30.4%] items-center justify-center rounded-lg bg-white/15 text-[10px] font-semibold tracking-wider text-white/80 uppercase">
                  Pose 01
                </div>
                <div className="flex h-[30.4%] items-center justify-center rounded-lg bg-white/15 text-[10px] font-semibold tracking-wider text-white/80 uppercase">
                  Pose 02
                </div>
                <div className="flex h-[30.4%] items-center justify-center rounded-lg bg-white/15 text-[10px] font-semibold tracking-wider text-white/80 uppercase">
                  Pose 03
                </div>
              </div>

              <img
                src={activeFrame?.assets?.strip || '/frames/strip-voyage.svg'}
                alt="Preview Strip Gemini Voyage"
                className="relative z-10 h-full w-full object-fill"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
