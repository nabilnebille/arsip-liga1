'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Shield,
  Shirt,
  Tag,
  Palette,
  ArrowRight,
  Calendar,
  X,
  RotateCcw,
} from 'lucide-react';
import { FilterSelect, FilterOption } from '@/components/FilterSelect';

export interface JerseyItem {
  id: string;
  club_name: string;
  season: string;
  kit_type: string;
  apparel: string;
  sponsor: string;
  color: string;
  image_url: string;
  description: string;
}

interface JerseyGalleryProps {
  jerseys: JerseyItem[];
}

const KIT_TYPES = ['Home', 'Away', 'Third', 'GK'];

const TYPE_OPTIONS: FilterOption[] = [
  { label: 'Semua Tipe Kostum', value: 'ALL' },
  ...KIT_TYPES.map((type) => ({
    label: `Kostum ${type}`,
    value: type,
  })),
];

function JerseyPreview({
  imageUrl,
  clubName,
  season,
  color,
}: {
  imageUrl?: string;
  clubName: string;
  season: string;
  color: string;
}) {
  const [hasError, setHasError] = useState(false);
  const hasImage = Boolean(imageUrl && !hasError);

  return (
    <div
      className={`relative h-52 w-full bg-gradient-to-b from-[#141A29] via-[#0F1420] to-[#0B0F19] rounded-xl border border-white/[0.07] group-hover:border-cyan-400/35 flex items-center justify-center overflow-hidden transition-colors duration-300 ${
        hasImage ? 'p-0' : 'p-4'
      }`}
    >
      {/* Badge Musim */}
      <span className="absolute right-2.5 top-2.5 z-20 text-[10px] font-extrabold text-cyan-300 bg-[#0B0F19]/85 border border-cyan-400/30 px-2.5 py-0.5 rounded-md shadow-md backdrop-blur-md">
        {season}
      </span>

      {hasImage ? (
        <>
          <img
            src={imageUrl}
            alt={`Jersey ${clubName} ${season}`}
            onError={() => setHasError(true)}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
          />
          {/* Gradasi halus di bagian atas agar badge musim selalu terbaca jelas */}
          <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/55 to-transparent pointer-events-none z-10" />
        </>
      ) : (
        <>
          {/* Spotlight Glow di Belakang Ikon Placeholder */}
          <div className="w-24 h-24 rounded-full bg-cyan-400/10 group-hover:bg-cyan-400/20 blur-2xl absolute pointer-events-none transition-colors duration-300" />
          <div className="relative z-10 flex flex-col items-center justify-center gap-2 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-blue-500/15 to-cyan-500/5 border border-cyan-400/20 flex items-center justify-center group-hover:scale-105 group-hover:border-cyan-400/45 transition duration-300">
              <Shirt className="w-8 h-8 text-cyan-300 drop-shadow-[0_0_10px_rgba(34,211,238,0.25)]" />
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300/85">
              {color || 'Official Kit'}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export default function JerseyGallery({ jerseys }: JerseyGalleryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClub, setSelectedClub] = useState<string>('ALL');
  const [selectedSeason, setSelectedSeason] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');

  const uniqueClubs = useMemo(() => {
    return Array.from(new Set(jerseys.map((j) => j.club_name).filter(Boolean))).sort();
  }, [jerseys]);

  const uniqueSeasons = useMemo(() => {
    return Array.from(new Set(jerseys.map((j) => j.season).filter(Boolean)))
      .sort()
      .reverse();
  }, [jerseys]);

  const clubOptions: FilterOption[] = useMemo(
    () => [
      { label: `Semua Klub (${uniqueClubs.length})`, value: 'ALL' },
      ...uniqueClubs.map((club) => ({ label: club, value: club })),
    ],
    [uniqueClubs]
  );

  const seasonOptions: FilterOption[] = useMemo(
    () => [
      { label: `Semua Musim (${uniqueSeasons.length})`, value: 'ALL' },
      ...uniqueSeasons.map((season) => ({
        label: `Musim ${season}`,
        value: season,
      })),
    ],
    [uniqueSeasons]
  );

  const filteredJerseys = useMemo(() => {
    return jerseys.filter((item) => {
      const term = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !term ||
        item.club_name.toLowerCase().includes(term) ||
        item.apparel.toLowerCase().includes(term) ||
        item.color.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term);

      const matchesClub = selectedClub === 'ALL' || item.club_name === selectedClub;
      const matchesSeason = selectedSeason === 'ALL' || item.season === selectedSeason;
      const matchesType =
        selectedType === 'ALL' ||
        item.kit_type.toLowerCase() === selectedType.toLowerCase();

      return matchesSearch && matchesClub && matchesSeason && matchesType;
    });
  }, [jerseys, searchQuery, selectedClub, selectedSeason, selectedType]);

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    selectedClub !== 'ALL' ||
    selectedSeason !== 'ALL' ||
    selectedType !== 'ALL';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedClub('ALL');
    setSelectedSeason('ALL');
    setSelectedType('ALL');
  };

  const getKitBadgeStyle = (type: string) => {
    const normalized = type.toLowerCase();
    if (normalized === 'home') {
      return 'text-cyan-300 bg-gradient-to-r from-blue-500/20 to-cyan-500/15 border-cyan-400/30';
    }
    if (normalized === 'away') {
      return 'text-emerald-300 bg-gradient-to-r from-emerald-500/15 to-teal-500/10 border-emerald-400/30';
    }
    if (normalized === 'third') {
      return 'text-amber-300 bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border-amber-400/35';
    }
    return 'text-purple-300 bg-gradient-to-r from-purple-500/20 to-fuchsia-500/10 border-purple-400/30';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ==================== HEADER PAGE ==================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 bg-gradient-to-br from-[#1E253B] via-[#1A1F2E] to-[#121726] p-6 md:p-7 rounded-3xl border border-white/[0.08] relative overflow-hidden shadow-xl shadow-black/25">
        {/* Garis Aksentuasi Atas */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-purple-400/70 via-cyan-400/75 to-transparent pointer-events-none" />

        {/* Ambient Glow */}
        <div className="absolute -right-12 -top-12 w-72 h-72 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-16 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-300 bg-[#0F1420]/90 border border-cyan-400/30 px-3 py-1 rounded-full shadow-sm shadow-cyan-500/10">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            BRI Liga 1 Database
          </span>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-2.5 bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
            Database Arsip Jersey
          </h1>

          <p className="text-xs sm:text-sm text-slate-300/85 mt-1 max-w-xl leading-relaxed">
            Dokumentasi desain kostum kandang, tandang, dan edisi khusus klub-klub kasta tertinggi Indonesia.
          </p>
        </div>

        {/* STATISTIK RINGKAS */}
        <div className="flex items-center gap-4 bg-gradient-to-b from-[#151C2E] to-[#0F1420] px-4 py-3 rounded-2xl border border-white/[0.08] shadow-md shrink-0 relative z-10">
          <div className="text-center">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
              Total Jersey
            </p>
            <p className="text-lg font-black text-white">{jerseys.length}</p>
          </div>
          <div className="h-7 w-[1px] bg-white/10" />
          <div className="text-center">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
              Klub Terdata
            </p>
            <p className="text-lg font-black bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              {uniqueClubs.length}
            </p>
          </div>
        </div>
      </div>

      {/* ==================== SEARCH & FILTER BAR SERAGAM ==================== */}
      <div className="filter-bar-arsip relative z-30 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
          {/* Kolom Pencarian */}
          <div className="relative">
            <Search className="w-4 h-4 text-cyan-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari klub, apparel, atau warna..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="filter-search-arsip pr-9"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Dropdown Klub Kustom */}
          <FilterSelect
            value={selectedClub}
            onChange={setSelectedClub}
            options={clubOptions}
            placeholder={`Semua Klub (${uniqueClubs.length})`}
          />

          {/* Dropdown Musim Kustom */}
          <FilterSelect
            value={selectedSeason}
            onChange={setSelectedSeason}
            options={seasonOptions}
            placeholder={`Semua Musim (${uniqueSeasons.length})`}
            icon={<Calendar className="w-3.5 h-3.5 text-cyan-400/80" />}
          />

          {/* Dropdown Tipe Kostum Kustom */}
          <FilterSelect
            value={selectedType}
            onChange={setSelectedType}
            options={TYPE_OPTIONS}
            placeholder="Semua Tipe Kostum"
          />
        </div>

        {/* Bar Ringkasan & Tombol Reset saat Filter Aktif */}
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/[0.06] text-xs">
            <span className="text-slate-400">
              Menampilkan{' '}
              <strong className="font-extrabold text-cyan-300">
                {filteredJerseys.length}
              </strong>{' '}
              koleksi jersey sesuai filter
            </span>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-cyan-300 hover:text-cyan-200 bg-[#0F1420]/90 border border-white/[0.08] hover:border-cyan-400/40 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filter</span>
            </button>
          </div>
        )}
      </div>

      {/* ==================== GRID KARTU JERSEY ==================== */}
      {filteredJerseys.length === 0 ? (
        <div className="relative z-10 bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-2xl p-12 text-center text-textSecondary space-y-2">
          <Shirt className="w-10 h-10 mx-auto text-white/20 mb-2" />
          <p className="text-sm font-bold text-white">Jersey Tidak Ditemukan</p>
          <p className="text-xs">
            Coba sesuaikan kata kunci pencarian atau reset filter yang dipilih.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tampilkan semua jersey</span>
            </button>
          )}
        </div>
      ) : (
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredJerseys.map((jersey) => (
            <div
              key={jersey.id}
              className="group bg-gradient-to-b from-[#1D2436] to-[#161B28] rounded-2xl border border-white/[0.07] hover:border-cyan-400/50 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-1 flex flex-col justify-between overflow-hidden relative"
            >
              {/* Garis Aksentuasi Atas */}
              <div className="h-[2px] w-full bg-gradient-to-r from-blue-500/75 via-cyan-400/65 to-purple-400/40 opacity-65 group-hover:opacity-100 transition-opacity" />

              <div className="p-5 space-y-4">
                {/* BADGE KLUB & TIPE KOSTUM */}
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 bg-[#0F1420]/90 border border-blue-400/25 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm group-hover:border-cyan-400/50 transition">
                    <Shield className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate max-w-[130px]">{jersey.club_name}</span>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg border shrink-0 uppercase ${getKitBadgeStyle(
                      jersey.kit_type
                    )}`}
                  >
                    {jersey.kit_type}
                  </span>
                </div>

                {/* PREVIEW VISUAL JERSEY */}
                <JerseyPreview
                  imageUrl={jersey.image_url}
                  clubName={jersey.club_name}
                  season={jersey.season}
                  color={jersey.color}
                />

                {/* NAMA KLUB & DESKRIPSI SINGKAT */}
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-white truncate group-hover:text-cyan-300 transition">
                    {jersey.club_name.toUpperCase()}
                  </h3>
                  <p className="text-[11px] text-slate-300/80 line-clamp-2 leading-relaxed">
                    {jersey.description}
                  </p>
                </div>

                {/* METADATA APPAREL & WARNA */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                  <div className="bg-[#0F1420]/85 p-2.5 rounded-xl border border-white/[0.04]">
                    <p className="text-[9px] font-bold text-textSecondary uppercase flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5 text-emerald-400" /> Apparel
                    </p>
                    <p className="font-extrabold text-emerald-400 mt-0.5 truncate">
                      {jersey.apparel || '-'}
                    </p>
                  </div>

                  <div className="bg-[#0F1420]/85 p-2.5 rounded-xl border border-white/[0.04]">
                    <p className="text-[9px] font-bold text-textSecondary uppercase flex items-center gap-1">
                      <Palette className="w-2.5 h-2.5 text-cyan-400" /> Warna
                    </p>
                    <p className="font-bold text-white mt-0.5 truncate">
                      {jersey.color || '-'}
                    </p>
                  </div>
                </div>
              </div>

              {/* TOMBOL AKSI PENUH */}
              <Link
                href={`/jersey/${encodeURIComponent(jersey.id)}`}
                className="bg-[#0F1420]/95 hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500 border-t border-white/[0.07] p-3 text-center text-xs font-extrabold text-white transition-all duration-200 flex items-center justify-center gap-1.5 group/btn"
              >
                <span>Lihat Detail Jersey</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400 group-hover/btn:text-white group-hover/btn:translate-x-1 transition-all" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}