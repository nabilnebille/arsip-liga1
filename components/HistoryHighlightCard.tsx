'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Trophy,
  Shield,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  SavedHistoryHighlight,
  HISTORY_HIGHLIGHTS_STORAGE_KEY,
} from './ClubChampionHighlights';

const DEFAULT_HISTORY_ITEMS: SavedHistoryHighlight[] = [
  {
    id: 'default-final-2014',
    clubSlug: 'persib-bandung',
    clubName: 'Persib Bandung',
    clubCode: 'PSB',
    clubLogo: '',
    badge: 'HARI INI DALAM SEJARAH',
    title: 'Final Liga Indonesia 2014',
    subtitle: 'Persib Bandung • Stadion Gelora Sriwijaya Jakabaring',
    storySummary:
      'Persib Bandung menjuarai liga via adu penalti vs Persipura Jayapura di Jakabaring, mengakhiri puasa gelar 19 tahun.',
    href: '/klub/persib-bandung',
    linkLabel: 'Buka Arsip Sejarah',
  },
  {
    id: 'default-rekor-2017',
    clubSlug: 'bali-united',
    clubName: 'Bali United',
    clubCode: 'BLI',
    clubLogo: '',
    badge: 'REKOR ERA LIGA 1',
    title: '37 Gol Semusim Sylvano Comvalius',
    subtitle: 'Bali United • Musim 2017',
    storySummary:
      'Penyerang asal Belanda tersebut memecahkan rekor gol terbanyak dalam satu musim kompetisi kasta tertinggi Indonesia.',
    href: '/statistik',
    linkLabel: 'Buka Pusat Statistik',
  },
];

export default function HistoryHighlightCard() {
  const [savedItems, setSavedItems] = useState<SavedHistoryHighlight[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const loadHighlights = () => {
      try {
        const raw = localStorage.getItem(HISTORY_HIGHLIGHTS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setSavedItems(parsed);
            setActiveIndex(0);
            setLogoError(false);
          }
        }
      } catch {
        // Abaikan jika storage gagal dibaca
      }
    };

    loadHighlights();
    window.addEventListener('bri-liga1-highlight-updated', loadHighlights);
    return () =>
      window.removeEventListener('bri-liga1-highlight-updated', loadHighlights);
  }, []);

  const allItems = useMemo(() => {
    if (savedItems.length === 0) return DEFAULT_HISTORY_ITEMS;
    const savedIds = new Set(savedItems.map((i) => i.id));
    const remainingDefaults = DEFAULT_HISTORY_ITEMS.filter(
      (d) => !savedIds.has(d.id)
    );
    return [...savedItems, ...remainingDefaults];
  }, [savedItems]);

  const current = allItems[activeIndex % allItems.length] || DEFAULT_HISTORY_ITEMS[0];
  const isClubHighlight = !current.id.startsWith('default-');

  const handlePrev = () => {
    setLogoError(false);
    setActiveIndex((prev) => (prev - 1 + allItems.length) % allItems.length);
  };

  const handleNext = () => {
    setLogoError(false);
    setActiveIndex((prev) => (prev + 1) % allItems.length);
  };

  return (
    <div className="bg-[#1A1F2E] rounded-3xl border border-white/[0.06] p-6 flex flex-col justify-between relative overflow-hidden">
      {/* BARIS ATAS: KONTEN KIRI + KOTAK LOGO/IKON KANAN (Identik dengan Hall of Fame) */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider ${
              isClubHighlight ? 'text-amber-400' : 'text-textSecondary'
            }`}
          >
            {isClubHighlight ? (
              <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <Calendar className="w-3.5 h-3.5 text-textSecondary shrink-0" />
            )}
            <span className="truncate">{current.badge}</span>
          </span>

          <h3 className="text-xl font-black text-white pt-0.5 truncate">
            {current.title}
          </h3>

          <p className="text-xs text-textSecondary truncate">
            {current.subtitle}
          </p>

          <p className="text-xs text-slate-300 italic pt-1.5 line-clamp-2 leading-relaxed">
            &ldquo;{current.storySummary}&rdquo;
          </p>
        </div>

        {/* KOTAK KANAN ATAS: LOGO KLUB ATAU IKON PERISAI */}
        <div className="w-16 h-16 rounded-2xl bg-[#0F1420] border border-white/[0.08] p-2.5 flex items-center justify-center shrink-0">
          {current.clubLogo && !logoError ? (
            <img
              src={current.clubLogo}
              alt={current.clubName}
              onError={() => setLogoError(true)}
              className="w-full h-full object-contain"
            />
          ) : (
            <Shield className="w-6 h-6 text-textSecondary" />
          )}
        </div>
      </div>

      {/* BARIS BAWAH: TAUTAN AKSES CEPAT KIRI + TOMBOL < > KANAN */}
      <div className="pt-5 flex items-center justify-between gap-3">
        <Link
          href={current.href}
          className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:underline"
        >
          <span>{current.linkLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Sorotan sebelumnya"
            className="w-7 h-7 rounded-lg bg-[#0F1420] hover:bg-white/10 border border-white/[0.08] text-textSecondary hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Sorotan berikutnya"
            className="w-7 h-7 rounded-lg bg-[#0F1420] hover:bg-white/10 border border-white/[0.08] text-textSecondary hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}