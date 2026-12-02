'use client';

import { useState, useEffect } from 'react';
import { Trophy, Award, X, Sparkles, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';

interface TrophyItem {
  year: string;
  title: string;
}

interface ClubGlorySectionProps {
  clubName: string;
  gloryTitle: string;
  gloryStory: string;
  lastAchievement: string;
  trophies: TrophyItem[];
}

export default function ClubGlorySection({
  clubName,
  gloryTitle,
  gloryStory,
  lastAchievement,
  trophies,
}: ClubGlorySectionProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);

  const openSliderModal = (slideIndex: 0 | 1) => {
    setActiveSlide(slideIndex);
    setIsMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    });
  };

  const closeSliderModal = () => {
    setIsVisible(false);
    setTimeout(() => {
      setIsMounted(false);
    }, 300);
  };

  useEffect(() => {
    if (!isMounted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSliderModal();
      if (e.key === 'ArrowRight') setActiveSlide(1);
      if (e.key === 'ArrowLeft') setActiveSlide(0);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMounted]);

  return (
    <>
      {/* 2 Kotak Sejajar di Bagian Bawah Profil & Sejarah Klub */}
      <div className="mt-8 border-t border-white/10 pt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Kotak Kiri: Sejarah Singkat Kejayaan */}
          <button
            type="button"
            onClick={() => openSliderModal(0)}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#070B15]/85 p-4 text-left transition-all duration-200 hover:border-amber-400/40 hover:bg-slate-900/90 hover:shadow-[0_0_20px_rgba(251,191,36,0.1)] cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/10 text-amber-400 transition-transform group-hover:scale-105">
                <Trophy className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Era Kejayaan
                </span>
                <span className="mt-0.5 block truncate text-xs font-extrabold text-white">
                  Sejarah Singkat Kejayaan
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                  Klik untuk membaca kisah klub
                </span>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-amber-400" />
          </button>

          {/* Kotak Kanan: Jejak Prestasi & Trofi */}
          <button
            type="button"
            onClick={() => openSliderModal(1)}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#070B15]/85 p-4 text-left transition-all duration-200 hover:border-cyan-500/40 hover:bg-slate-900/90 hover:shadow-[0_0_20px_rgba(6,182,212,0.1)] cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400 transition-transform group-hover:scale-105">
                <Award className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Jejak Prestasi
                </span>
                <span className="mt-0.5 block truncate text-xs font-extrabold text-white">
                  {lastAchievement}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                  Klik untuk melihat daftar trofi
                </span>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-cyan-400" />
          </button>
        </div>
      </div>

      {/* Popup Modal dengan Animasi Slider Halus */}
      {isMounted && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm transition-all duration-300 ease-out ${
            isVisible ? 'bg-black/75 opacity-100' : 'bg-black/0 opacity-0'
          }`}
          onClick={closeSliderModal}
        >
          <div
            className={`relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#0B132B] p-6 md:p-7 text-white shadow-[0_0_40px_rgba(0,0,0,0.85)] transition-all duration-300 ease-out ${
              isVisible
                ? 'translate-x-0 translate-y-0 scale-100 opacity-100'
                : 'translate-x-10 translate-y-4 scale-95 opacity-0'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal (Tetap Sama Gaya & Bentuknya) */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors duration-300 ${
                    activeSlide === 0
                      ? 'border-amber-400/30 bg-amber-400/10 text-amber-400'
                      : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400'
                  }`}
                >
                  {activeSlide === 0 ? (
                    <Trophy className="h-5 w-5" />
                  ) : (
                    <Award className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${
                      activeSlide === 0 ? 'text-amber-400' : 'text-cyan-400'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {activeSlide === 0 ? 'Sejarah Kejayaan Klub' : 'Jejak Prestasi & Trofi'}
                  </span>
                  <h3 className="text-lg font-black text-white uppercase">
                    {clubName}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={closeSliderModal}
                className="rounded-xl border border-white/10 bg-slate-900/80 p-2 text-slate-400 transition-colors hover:border-white/20 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Viewport Slider Konten */}
            <div className="mt-5 overflow-hidden">
              <div
                className="flex w-[200%] transition-transform duration-300 ease-out"
                style={{ transform: `translateX(-${activeSlide * 50}%)` }}
              >
                {/* Slide 1: Sejarah Singkat Kejayaan */}
                <div className="w-1/2 pr-1">
                  <div className="rounded-2xl border border-white/10 bg-[#070B15]/85 p-4 space-y-2.5">
                    <h4 className="text-sm font-extrabold text-cyan-400">
                      {gloryTitle}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-300 md:text-sm">
                      {gloryStory}
                    </p>
                  </div>
                </div>

                {/* Slide 2: Jejak Prestasi & Trofi */}
                <div className="w-1/2 pl-1">
                  <div className="space-y-2.5">
                    {trophies.length > 0 ? (
                      trophies.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#070B15]/85 px-4 py-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
                            <span className="font-semibold text-white">
                              {item.title}
                            </span>
                          </div>
                          <span className="shrink-0 rounded-md bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-400">
                            {item.year}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-[#070B15]/85 p-4 text-xs text-slate-300">
                        Pencapaian terbaik:{' '}
                        <span className="font-bold text-amber-400">{lastAchievement}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Modal: Navigasi Slider di Kiri + Tombol Tutup di Kanan */}
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSlide(0)}
                  aria-label="Slide sebelumnya"
                  className="rounded-lg border border-white/10 bg-slate-900/80 p-1.5 text-slate-400 transition-colors hover:border-white/20 hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <div className="flex items-center gap-1.5 px-1">
                  <button
                    type="button"
                    onClick={() => setActiveSlide(0)}
                    aria-label="Slide 1"
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      activeSlide === 0 ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setActiveSlide(1)}
                    aria-label="Slide 2"
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      activeSlide === 1 ? 'w-5 bg-cyan-400' : 'w-1.5 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSlide(1)}
                  aria-label="Slide berikutnya"
                  className="rounded-lg border border-white/10 bg-slate-900/80 p-1.5 text-slate-400 transition-colors hover:border-white/20 hover:text-white cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={closeSliderModal}
                className="rounded-xl border border-cyan-500/40 bg-cyan-500/20 px-4 py-2 text-xs font-bold text-cyan-300 transition-colors hover:bg-cyan-500/30 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}