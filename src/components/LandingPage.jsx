import { Camera, Sparkles, MapPin, Calendar } from 'lucide-react';
import {
  GradCapCharm,
  LightbulbCharm,
  MegaphoneCharm,
  GlobeCharm,
  OpenBookCharm,
} from './GsaElements';

export default function LandingPage({ onStart, activeFrame }) {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-8.5rem)] w-full max-w-6xl flex-col justify-center px-4 pb-10 pt-8 sm:px-6 md:pt-12">
      {/* Hero Section: Starry Photobooth theme paired directly with the clean printable keepsake strip */}
      <section className="relative grid w-full items-center gap-12 md:grid-cols-12 md:gap-10">
        {/* Left: Bold "GEMINI VOYAGE" + "Photobooth" hero */}
        <div className="flex flex-col items-center text-center md:col-span-7 md:items-start md:text-left">
          {/* Clean event highlight badge */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#7dd3fc]/35 bg-[#38bdf8]/12 px-3.5 py-1 text-xs font-semibold text-[#e0f2fe]">
            <Sparkles className="h-3.5 w-3.5 text-[#7dd3fc]" />
            <span>Capture the Moment</span>
          </div>

          <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl md:text-[4.5rem]">
            <span className="voyage-title-glow">Gemini Voyage</span>
          </h1>

          <p className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[#bae6fd] sm:text-3xl md:text-4xl">
            Photobooth
          </p>

          <p className="font-display mt-4 text-lg font-semibold text-[#f0f9ff] sm:text-xl">
            Explore English. Capture Your Journey.
          </p>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#bfd3ee] sm:text-base">
            Your Journey Begins Here. Explore new possibilities, practice English with Gemini Live,
            and take home a keepsake photo strip from the event.
          </p>

          {/* White text-based GSA identity pill (no official logo) + batch/campus meta */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
            <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#f8fafc] px-3.5 py-1.5 text-xs font-semibold text-[#0a1833] shadow-sm">
              <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#EA4335]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#FBBC05]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" />
              </span>
              Google Student Ambassador
            </span>

            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#7dd3fc]/30 bg-[#0d1f3f]/75 px-3 py-1.5 text-xs font-medium text-[#e0f2fe]">
              <Calendar className="h-3.5 w-3.5 text-[#7dd3fc]" />
              Batch 2 · 2026
            </span>

            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-[#0d1f3f]/75 px-3 py-1.5 text-xs font-medium text-[#dbeafe]">
              <MapPin className="h-3.5 w-3.5 text-[#7dd3fc]" />
              On Campus
            </span>
          </div>

          <div className="mt-7 flex w-full flex-col items-center gap-3 sm:w-auto md:items-start">
            <button
              type="button"
              onClick={onStart}
              className="voyage-cta inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] sm:w-auto sm:text-base"
            >
              <Camera className="h-4.5 w-4.5" />
              <span>Start Your Voyage</span>
            </button>

            <p className="text-xs text-[#9cb8df]">
              Allow camera access to begin your photo journey.
            </p>
          </div>
        </div>

        {/* Right: Clean, single printable keepsake strip with lively glossy 3D campus charms */}
        <div className="relative flex flex-col items-center md:col-span-5 md:items-end">
          <div className="relative flex flex-col items-center">
            <GradCapCharm className="pointer-events-none absolute -right-12 -top-10 z-20 w-24 rotate-12 drop-shadow-[0_12px_24px_rgba(37,99,235,0.45)] sm:-right-16 sm:-top-12 sm:w-28 md:w-32" />

            <LightbulbCharm className="pointer-events-none absolute -left-12 bottom-16 z-20 w-18 -rotate-12 drop-shadow-[0_12px_22px_rgba(250,204,21,0.3)] sm:-left-16 sm:bottom-20 sm:w-22 md:w-24" />

            <OpenBookCharm className="pointer-events-none absolute -right-10 bottom-24 z-20 hidden w-20 -rotate-6 drop-shadow-[0_10px_20px_rgba(56,189,248,0.32)] sm:block md:w-24" />

            <div className="relative z-10 aspect-[1/3] w-[200px] overflow-hidden rounded-lg shadow-[0_24px_60px_rgba(3,9,24,0.6)] sm:w-[224px]">
              <img
                src={activeFrame?.assets?.strip || '/frames/strip-voyage.svg'}
                alt="I Was Part of Gemini Voyage 2026 photo strip frame"
                className="block h-full w-full bg-[#091b3a]/40 object-fill"
              />
            </div>

            <p className="mt-3 text-center text-xs font-medium text-[#9ec5f8]">
              Printable 4R keepsake strip · 2 matching strips per sheet
            </p>
          </div>
        </div>
      </section>

      {/* Flowing cosmic ribbon featuring Batch 2 · 2026 + campus charms */}
      <div className="relative mt-14">
        <GlobeCharm className="pointer-events-none absolute -left-6 -top-10 z-20 hidden w-20 drop-shadow-[0_12px_22px_rgba(16,185,129,0.35)] sm:block md:-left-8 md:-top-12 md:w-24" />

        <MegaphoneCharm className="pointer-events-none absolute -top-12 right-2 z-20 hidden w-22 -rotate-6 drop-shadow-[0_12px_22px_rgba(16,185,129,0.35)] sm:block md:-top-14 md:right-6 md:w-26" />

        <div className="voyage-glass relative overflow-hidden rounded-2xl px-5 py-4 sm:px-7">
          <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:pl-14 sm:pr-20 sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
              <span className="font-display text-sm font-bold tracking-wide text-[#f8fafc] sm:text-base">
                Batch 2 · 2026
              </span>
              <span className="hidden text-white/30 sm:inline" aria-hidden="true">|</span>
              <span className="text-xs text-[#dbeafe] sm:text-sm">
                Google Student Ambassador Campus Experience
              </span>
            </div>
            <span className="font-display text-xs font-semibold text-[#bae6fd]">
              Together, we rise further.
            </span>
          </div>
        </div>
      </div>

      {/* Single quiet privacy note */}
      <p className="mx-auto mt-5 max-w-xl rounded-full bg-[#0b192c]/45 px-4 py-1.5 text-center text-xs text-[#e0f2fe]">
        Camera runs locally in your browser. Photos are only uploaded when you create a QR code or
        send them to the print station.
      </p>
    </main>
  );
}
