'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Trophy,
  Award,
  X,
  Sparkles,
  ChevronRight,
  Pin,
  Star,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';

export interface ChampionHighlightBox {
  id: string;
  badge: string;
  title: string;
  countLabel: string;
  seasons: string[];
  description: string;
  storyTitle: string;
  storySummary: string;
  keyFactors?: string[];
  accent: 'gold' | 'blue';
}

export interface SavedHistoryHighlight {
  id: string;
  clubSlug: string;
  clubName: string;
  clubCode: string;
  clubLogo: string;
  badge: string;
  title: string;
  subtitle: string;
  storySummary: string;
  href: string;
  linkLabel: string;
}

export const HISTORY_HIGHLIGHTS_STORAGE_KEY = 'bri_liga1_history_highlights';

interface ClubChampionHighlightsProps {
  clubSlug: string;
  clubName: string;
  clubCode: string;
  clubLogo: string;
  boxes: [ChampionHighlightBox, ChampionHighlightBox];
}

export default function ClubChampionHighlights({
  clubSlug,
  clubName,
  clubCode,
  clubLogo,
  boxes,
}: ClubChampionHighlightsProps) {
  const [activeBox, setActiveBox] = useState<ChampionHighlightBox | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openModal = useCallback((box: ChampionHighlightBox) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveBox(box);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsModalVisible(true);
      });
    });
  }, []);

  const closeModal = useCallback(() => {
    setIsModalVisible(false);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setActiveBox(null);
    }, 240);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!activeBox) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeBox, closeModal]);

  const handleBoxClick = (box: ChampionHighlightBox) => {
    openModal(box);

    const highlightId = `${clubSlug}-${box.id}`;
    const seasonInfo =
      box.seasons.length > 0 ? box.seasons.join(' • ') : box.countLabel;

    const newEntry: SavedHistoryHighlight = {
      id: highlightId,
      clubSlug,
      clubName,
      clubCode,
      clubLogo,
      badge: `SOROTAN JUARA • ${clubName.toUpperCase()}`,
      title: box.storyTitle || box.title,
      subtitle: `${clubName} • ${seasonInfo}`,
      storySummary: box.storySummary,
      href: `/klub/${clubSlug}`,
      linkLabel: `Buka Profil ${clubName}`,
    };

    try {
      const raw = localStorage.getItem(HISTORY_HIGHLIGHTS_STORAGE_KEY);
      const existing: SavedHistoryHighlight[] = raw ? JSON.parse(raw) : [];
      const filtered = existing.filter((item) => item.id !== highlightId);
      const updated = [newEntry, ...filtered].slice(0, 10);

      localStorage.setItem(
        HISTORY_HIGHLIGHTS_STORAGE_KEY,
        JSON.stringify(updated)
      );
      window.dispatchEvent(new Event('bri-liga1-highlight-updated'));
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  };

  const storyParagraphs = activeBox
    ? activeBox.storySummary
        .split(/\n\s*\n|\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const isModalGold = activeBox?.accent === 'gold';

  return (
    <>
      {/* ==================== 2 KOTAK HIGHLIGHT JUARA ==================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {boxes.map((box) => {
          const isGold = box.accent === 'gold';

          return (
            <button
              key={box.id}
              type="button"
              onClick={() => handleBoxClick(box)}
              className={`group text-left rounded-3xl border p-6 md:p-7 flex flex-col justify-between relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:-translate-y-1 hover:shadow-xl cursor-pointer shadow-lg shadow-black/20 ${
                isGold
                  ? 'bg-gradient-to-br from-[#251F24] via-[#1A1F2E] to-[#131724] border-amber-400/25 hover:border-amber-400/60 hover:shadow-amber-500/10'
                  : 'bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] border-white/[0.08] hover:border-cyan-400/55 hover:shadow-cyan-500/10'
              }`}
            >
              {/* Garis Aksentuasi Atas */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-75 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none ${
                  isGold
                    ? 'from-transparent via-amber-400/85 via-yellow-300/45 to-transparent'
                    : 'from-transparent via-cyan-400/80 via-blue-500/45 to-transparent'
                }`}
              />

              {/* Ambient Glow */}
              <div
                aria-hidden="true"
                className={`absolute -right-10 -bottom-10 w-44 h-44 rounded-full blur-3xl pointer-events-none transition-opacity duration-300 ${
                  isGold
                    ? 'bg-amber-400/15 group-hover:opacity-100'
                    : 'bg-blue-500/15 group-hover:opacity-100'
                }`}
              />

              <div className="space-y-4 relative z-10 w-full">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg border shadow-sm ${
                        isGold
                          ? 'text-amber-300 bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border-amber-400/35'
                          : 'text-cyan-300 bg-[#0F1420]/90 border-cyan-400/30'
                      }`}
                    >
                      {isGold ? (
                        <Trophy className="w-3 h-3 text-amber-400" />
                      ) : (
                        <Award className="w-3 h-3 text-cyan-400" />
                      )}
                      {box.badge}
                    </span>

                    <h3
                      className={`text-lg font-black text-white pt-1 transition-colors duration-300 ${
                        isGold
                          ? 'group-hover:text-amber-300'
                          : 'group-hover:text-cyan-300'
                      }`}
                    >
                      {box.title}
                    </h3>
                  </div>

                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-center shrink-0 border shadow-md ${
                      isGold
                        ? 'bg-gradient-to-b from-[#191824] to-[#0F1420] border-amber-400/25'
                        : 'bg-gradient-to-b from-[#152034] to-[#0F1420] border-cyan-400/25'
                    }`}
                  >
                    <span
                      className={`block text-base font-black leading-none bg-clip-text text-transparent ${
                        isGold
                          ? 'bg-gradient-to-r from-amber-300 to-yellow-500'
                          : 'bg-gradient-to-r from-blue-400 to-cyan-300'
                      }`}
                    >
                      {box.countLabel}
                    </span>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase mt-1 tracking-wider">
                      Koleksi
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300/85 leading-relaxed">
                  {box.description}
                </p>

                {box.seasons.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {box.seasons.map((seasonItem) => (
                      <span
                        key={seasonItem}
                        className={`inline-flex items-center gap-1.5 bg-[#0F1420]/90 border text-xs font-extrabold px-3 py-1.5 rounded-xl shadow-sm transition-colors duration-300 ${
                          isGold
                            ? 'border-amber-400/25 text-amber-200 group-hover:border-amber-400/45'
                            : 'border-cyan-400/25 text-slate-100 group-hover:border-cyan-400/45'
                        }`}
                      >
                        <Trophy
                          className={`w-3 h-3 shrink-0 ${
                            isGold ? 'text-amber-400' : 'text-cyan-400'
                          }`}
                        />
                        <span>{seasonItem}</span>
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs font-extrabold">
                  <span
                    className={
                      isGold
                        ? 'text-amber-300 group-hover:text-amber-200 transition-colors'
                        : 'text-cyan-300 group-hover:text-cyan-200 transition-colors'
                    }
                  >
                    Baca Kisah &amp; Kunci Juara
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1 ${
                      isGold ? 'text-amber-400' : 'text-cyan-400'
                    }`}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ==================== MODAL CERITA SINGKAT MENGAPA BISA MENJUARAI ==================== */}
      {activeBox && (
        <div
          role="dialog"
          aria-modal="true"
          className={`fixed inset-0 z-50 bg-[#050811]/80 backdrop-blur-md flex items-center justify-center p-4 transition-opacity duration-200 ease-out ${
            isModalVisible ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={closeModal}
        >
          <div
            className={`w-full max-w-xl bg-gradient-to-b from-[#1E263B]/98 via-[#171C2A]/98 to-[#111520]/98 backdrop-blur-2xl border rounded-3xl p-6 md:p-7 space-y-5 shadow-2xl shadow-black/80 relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isModalGold ? 'border-amber-400/30' : 'border-cyan-400/30'
            } ${
              isModalVisible
                ? 'opacity-100 scale-100 translate-y-0'
                : 'opacity-0 scale-95 translate-y-3'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Garis Aksentuasi Atas Modal */}
            <div
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r pointer-events-none ${
                isModalGold
                  ? 'from-transparent via-amber-400/90 via-yellow-300/50 to-transparent'
                  : 'from-transparent via-cyan-400/90 via-blue-500/50 to-transparent'
              }`}
            />

            {/* Ambient Glow Modal */}
            <div
              aria-hidden="true"
              className={`absolute -right-12 -top-12 w-56 h-56 rounded-full blur-3xl pointer-events-none ${
                isModalGold ? 'bg-amber-400/15' : 'bg-cyan-400/15'
              }`}
            />

            {/* Header Modal */}
            <div className="flex items-start justify-between gap-4 relative z-10">
              <div className="space-y-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${
                    isModalGold
                      ? 'text-amber-300 bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border-amber-400/35'
                      : 'text-cyan-300 bg-[#0F1420]/90 border-cyan-400/30'
                  }`}
                >
                  <Sparkles
                    className={`w-3 h-3 ${
                      isModalGold ? 'text-amber-400' : 'text-cyan-400'
                    }`}
                  />
                  Kisah Kejayaan {clubName}
                </span>

                <h3
                  className={`text-xl font-black pt-1 bg-clip-text text-transparent bg-gradient-to-r ${
                    isModalGold
                      ? 'from-white via-amber-100 to-amber-300'
                      : 'from-white via-blue-100 to-cyan-200'
                  }`}
                >
                  {activeBox.storyTitle}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-xl bg-[#0F1420]/90 hover:bg-white/[0.08] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Tutup cerita"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Area Utama Cerita Juara */}
            <div className="bg-gradient-to-b from-[#121725] to-[#0B0F19] border border-white/[0.07] rounded-2xl p-5 space-y-4 max-h-[55vh] overflow-y-auto relative z-10 shadow-inner">
              <div className="space-y-2.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5" />
                  Mengapa {clubName} Bisa Menjuarai?
                </p>

                <div className="space-y-3 text-xs sm:text-sm text-slate-200/95 leading-relaxed">
                  {storyParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {activeBox.keyFactors && activeBox.keyFactors.length > 0 && (
                <div className="pt-3.5 border-t border-white/[0.07] space-y-2.5">
                  <p
                    className={`text-[10px] font-extrabold uppercase tracking-wider ${
                      isModalGold ? 'text-amber-300' : 'text-cyan-300'
                    }`}
                  >
                    Faktor Kunci Kejayaan
                  </p>
                  <ul className="grid grid-cols-1 gap-2">
                    {activeBox.keyFactors.map((factor, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-slate-300 bg-[#0F1420]/90 border border-white/[0.05] px-3 py-2 rounded-xl"
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            isModalGold ? 'text-amber-400' : 'text-cyan-400'
                          }`}
                        />
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Modal */}
            <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3 relative z-10">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <Pin className="w-3.5 h-3.5" />
                <span>Tersimpan di Sorotan Sejarah Beranda</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={closeModal}
                className={`text-xs font-extrabold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-lg ${
                  isModalGold
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-amber-500/25 hover:brightness-105'
                    : 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-blue-500/25 hover:brightness-105'
                }`}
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