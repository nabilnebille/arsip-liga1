'use client';

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  Shield,
  MapPin,
  ArrowRight,
  Calendar,
  Landmark,
  History,
  CheckCircle2,
  X,
  RotateCcw,
} from 'lucide-react';
import { FilterSelect, FilterOption } from '@/components/FilterSelect';

export interface ClubItem {
  id: string;
  slug: string;
  name: string;
  code: string;
  city: string;
  stadium: string;
  founded_year: string;
  nickname: string;
  league: string;
  logo: string;
  is_active: boolean;
  seasons_played: string[];
  last_season: string;
}

const SORT_OPTIONS: FilterOption[] = [
  { label: 'Urutkan: Nama Klub (A - Z)', value: 'NAME_ASC' },
  { label: 'Urutkan: Klub Tertua', value: 'OLDEST' },
  { label: 'Urutkan: Klub Termuda', value: 'NEWEST' },
];

function ClubLogoAvatar({
  logo,
  code,
  name,
}: {
  logo?: string;
  code: string;
  name: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (logo && !hasError) {
    return (
      <img
        src={logo}
        alt={name}
        onError={() => setHasError(true)}
        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      />
    );
  }

  return (
    <span className="text-xs font-black text-cyan-300 tracking-wider">
      {code}
    </span>
  );
}

export default function ClubsDirectoryClient({ clubs }: { clubs: ClubItem[] }) {
  const [statusTab, setStatusTab] = useState<'ALL' | 'ACTIVE' | 'ALUMNI'>('ALL');
  const [isSwitching, setIsSwitching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'NAME_ASC' | 'OLDEST' | 'NEWEST'>('NAME_ASC');

  const allTabRef = useRef<HTMLButtonElement | null>(null);
  const activeTabRef = useRef<HTMLButtonElement | null>(null);
  const alumniTabRef = useRef<HTMLButtonElement | null>(null);
  const switchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [pillStyle, setPillStyle] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
    ready: boolean;
  }>({
    top: 6,
    left: 6,
    width: 0,
    height: 0,
    ready: false,
  });

  const activeCount = useMemo(
    () => clubs.filter((c) => c.is_active).length,
    [clubs]
  );
  const alumniCount = useMemo(
    () => clubs.filter((c) => !c.is_active).length,
    [clubs]
  );

  const updatePillPosition = useCallback(() => {
    const activeEl =
      statusTab === 'ALL'
        ? allTabRef.current
        : statusTab === 'ACTIVE'
        ? activeTabRef.current
        : alumniTabRef.current;

    if (activeEl) {
      setPillStyle({
        top: activeEl.offsetTop,
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
        ready: true,
      });
    }
  }, [statusTab]);

  useEffect(() => {
    updatePillPosition();
    window.addEventListener('resize', updatePillPosition);
    return () => window.removeEventListener('resize', updatePillPosition);
  }, [updatePillPosition, clubs.length, activeCount, alumniCount]);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  const handleTabSwitch = (nextTab: 'ALL' | 'ACTIVE' | 'ALUMNI') => {
    if (nextTab === statusTab) return;
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);

    setIsSwitching(true);
    setStatusTab(nextTab);

    switchTimerRef.current = setTimeout(() => {
      setIsSwitching(false);
    }, 150);
  };

  const uniqueCities = useMemo(() => {
    return Array.from(
      new Set(clubs.map((c) => c.city).filter((c) => c && c !== '-'))
    ).sort();
  }, [clubs]);

  const cityOptions: FilterOption[] = useMemo(
    () => [
      { label: `Semua Kota (${uniqueCities.length})`, value: 'ALL' },
      ...uniqueCities.map((city) => ({ label: city, value: city })),
    ],
    [uniqueCities]
  );

  const filteredClubs = useMemo(() => {
    const filtered = clubs.filter((club) => {
      const matchesStatus =
        statusTab === 'ALL' ||
        (statusTab === 'ACTIVE' && club.is_active) ||
        (statusTab === 'ALUMNI' && !club.is_active);

      const term = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !term ||
        club.name.toLowerCase().includes(term) ||
        club.city.toLowerCase().includes(term) ||
        club.stadium.toLowerCase().includes(term) ||
        club.nickname.toLowerCase().includes(term);

      const matchesCity = selectedCity === 'ALL' || club.city === selectedCity;

      return matchesStatus && matchesSearch && matchesCity;
    });

    return [...filtered].sort((a, b) => {
      if (statusTab === 'ALL' && a.is_active !== b.is_active) {
        return a.is_active ? -1 : 1;
      }
      if (sortBy === 'OLDEST') {
        const yearA = parseInt(a.founded_year, 10) || 9999;
        const yearB = parseInt(b.founded_year, 10) || 9999;
        return yearA - yearB;
      }
      if (sortBy === 'NEWEST') {
        const yearA = parseInt(a.founded_year, 10) || 0;
        const yearB = parseInt(b.founded_year, 10) || 0;
        return yearB - yearA;
      }
      return a.name.localeCompare(b.name);
    });
  }, [clubs, statusTab, searchQuery, selectedCity, sortBy]);

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    selectedCity !== 'ALL' ||
    sortBy !== 'NAME_ASC';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('ALL');
    setSortBy('NAME_ASC');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ==================== HEADER PAGE (CROSSFADE GRADIENT HALUS) ==================== */}
      <div
        className={`flex flex-col lg:flex-row lg:items-center justify-between gap-5 p-6 md:p-7 rounded-3xl border transition-colors duration-500 ease-out relative overflow-hidden shadow-xl shadow-black/25 ${
          statusTab === 'ALUMNI'
            ? 'border-rose-500/30'
            : statusTab === 'ACTIVE'
            ? 'border-emerald-400/25'
            : 'border-white/[0.08]'
        }`}
      >
        {/* Lapisan Gradasi Latar (Crossfade Opacity agar mulus 60fps) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] transition-opacity duration-500 ease-out pointer-events-none ${
            statusTab === 'ALL' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br from-[#192836] via-[#1A1F2E] to-[#121726] transition-opacity duration-500 ease-out pointer-events-none ${
            statusTab === 'ACTIVE' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br from-[#2A1921] via-[#1A1F2E] to-[#131724] transition-opacity duration-500 ease-out pointer-events-none ${
            statusTab === 'ALUMNI' ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Lapisan Garis Aksentuasi Atas (Crossfade Opacity) */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/75 to-transparent transition-opacity duration-500 ease-out pointer-events-none ${
            statusTab === 'ALL' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/75 to-transparent transition-opacity duration-500 ease-out pointer-events-none ${
            statusTab === 'ACTIVE' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-rose-500/85 to-transparent transition-opacity duration-500 ease-out pointer-events-none ${
            statusTab === 'ALUMNI' ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Ambient Glow */}
        <div
          aria-hidden="true"
          className={`absolute -right-12 -top-12 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ease-out ${
            statusTab === 'ALUMNI'
              ? 'bg-rose-500/18'
              : statusTab === 'ACTIVE'
              ? 'bg-emerald-500/15'
              : 'bg-blue-500/15'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute left-1/3 -bottom-16 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ease-out ${
            statusTab === 'ALUMNI' ? 'bg-red-600/12' : 'bg-cyan-400/10'
          }`}
        />

        <div className="relative z-10">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full border transition-all duration-300 ease-out ${
              statusTab === 'ALUMNI'
                ? 'text-rose-300 bg-[#0F1420]/90 border-rose-500/35 shadow-sm shadow-rose-500/15'
                : statusTab === 'ACTIVE'
                ? 'text-emerald-300 bg-[#0F1420]/90 border-emerald-400/30 shadow-sm shadow-emerald-500/10'
                : 'text-cyan-300 bg-[#0F1420]/90 border-cyan-400/30 shadow-sm shadow-cyan-500/10'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse transition-colors duration-300 ${
                statusTab === 'ALUMNI'
                  ? 'bg-rose-500'
                  : statusTab === 'ACTIVE'
                  ? 'bg-emerald-400'
                  : 'bg-cyan-400'
              }`}
            />
            BRI Liga 1 Database
          </span>

          <h1
            className={`text-2xl sm:text-3xl font-black tracking-tight mt-2.5 bg-clip-text text-transparent transition-all duration-300 ${
              statusTab === 'ALUMNI'
                ? 'bg-gradient-to-r from-white via-rose-100 to-rose-300'
                : 'bg-gradient-to-r from-white via-blue-100 to-cyan-200'
            }`}
          >
            Database Sejarah Klub
          </h1>

          <p className="text-xs sm:text-sm text-slate-300/85 mt-1 max-w-xl leading-relaxed">
            Arsip lengkap kontestan aktif Liga 1 maupun klub historis yang pernah promosi dan berlaga di kasta tertinggi.
          </p>
        </div>

        {/* SLIDING PILL SWITCHER STATUS KLUB */}
        <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
          <div className="relative flex flex-wrap items-center gap-1.5 bg-[#0F1420]/95 p-1.5 rounded-2xl border border-white/[0.08] shadow-inner">
            {/* Indikator Pill Geser dengan Akselerasi GPU */}
            {pillStyle.ready && (
              <div
                aria-hidden="true"
                style={{
                  width: `${pillStyle.width}px`,
                  height: `${pillStyle.height}px`,
                  transform: `translate3d(${pillStyle.left}px, ${pillStyle.top}px, 0)`,
                }}
                className="pointer-events-none absolute top-0 left-0 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform overflow-hidden"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/30 transition-opacity duration-300 ${
                    statusTab === 'ALL' ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-400 shadow-lg shadow-emerald-500/30 transition-opacity duration-300 ${
                    statusTab === 'ACTIVE' ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-r from-rose-500 to-red-600 shadow-lg shadow-rose-500/35 transition-opacity duration-300 ${
                    statusTab === 'ALUMNI' ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            )}

            <button
              ref={allTabRef}
              type="button"
              onClick={() => handleTabSwitch('ALL')}
              className={`relative z-10 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors duration-300 cursor-pointer ${
                statusTab === 'ALL'
                  ? `text-white ${
                      !pillStyle.ready
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/30'
                        : ''
                    }`
                  : 'text-textSecondary hover:text-white'
              }`}
            >
              Semua ({clubs.length})
            </button>

            <button
              ref={activeTabRef}
              type="button"
              onClick={() => handleTabSwitch('ACTIVE')}
              className={`relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors duration-300 cursor-pointer ${
                statusTab === 'ACTIVE'
                  ? `text-slate-950 ${
                      !pillStyle.ready
                        ? 'bg-gradient-to-r from-emerald-400 to-teal-400 shadow-lg shadow-emerald-500/30'
                        : ''
                    }`
                  : 'text-textSecondary hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Liga 1 Aktif ({activeCount})</span>
            </button>

            <button
              ref={alumniTabRef}
              type="button"
              onClick={() => handleTabSwitch('ALUMNI')}
              className={`relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors duration-300 cursor-pointer ${
                statusTab === 'ALUMNI'
                  ? `text-white ${
                      !pillStyle.ready
                        ? 'bg-gradient-to-r from-rose-500 to-red-600 shadow-lg shadow-rose-500/35'
                        : ''
                    }`
                  : 'text-textSecondary hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Degradasi / Alumni ({alumniCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* ==================== SEARCH & FILTER BAR SERAGAM ==================== */}
      <div className="filter-bar-arsip relative z-30 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          {/* Kolom Pencarian */}
          <div className="relative">
            <Search
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                statusTab === 'ALUMNI' ? 'text-rose-400/80' : 'text-cyan-400/80'
              }`}
            />
            <input
              type="text"
              placeholder="Cari nama klub, kota, atau stadion..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`filter-search-arsip pr-9 ${
                statusTab === 'ALUMNI'
                  ? 'hover:border-rose-400/35 focus:border-rose-400/60 focus:ring-rose-500/15'
                  : ''
              }`}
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

          {/* Dropdown Filter Kota */}
          <FilterSelect
            value={selectedCity}
            onChange={setSelectedCity}
            options={cityOptions}
            placeholder={`Semua Kota (${uniqueCities.length})`}
          />

          {/* Dropdown Urutkan Klub */}
          <FilterSelect
            value={sortBy}
            onChange={(val) =>
              setSortBy(val as 'NAME_ASC' | 'OLDEST' | 'NEWEST')
            }
            options={SORT_OPTIONS}
            placeholder="Urutkan: Nama Klub (A - Z)"
          />
        </div>

        {/* Bar Ringkasan & Tombol Reset saat Filter Aktif */}
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/[0.06] text-xs">
            <span className="text-slate-400">
              Menampilkan{' '}
              <strong
                className={`font-extrabold ${
                  statusTab === 'ALUMNI' ? 'text-rose-300' : 'text-cyan-300'
                }`}
              >
                {filteredClubs.length}
              </strong>{' '}
              klub sesuai filter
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

      {/* ==================== GRID KARTU KLUB (TRANSISI LEMBUT) ==================== */}
      <div
        className={`relative z-10 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isSwitching ? 'opacity-35 translate-y-1.5' : 'opacity-100 translate-y-0'
        }`}
      >
        {filteredClubs.length === 0 ? (
          <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-2xl p-12 text-center text-textSecondary space-y-2">
            <Shield className="w-10 h-10 mx-auto text-white/20 mb-2" />
            <p className="text-sm font-bold text-white">Klub Tidak Ditemukan</p>
            <p className="text-xs">
              Coba sesuaikan kata kunci pencarian atau pilih tab kategori klub lainnya.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tampilkan semua klub</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredClubs.map((club) => {
              const seasonSummary =
                club.seasons_played.length === 1
                  ? `Musim ${club.seasons_played[0]}`
                  : club.seasons_played.length > 1
                  ? `${club.seasons_played.length} Musim (${club.seasons_played[0]}–${club.last_season})`
                  : club.nickname !== '-'
                  ? club.nickname
                  : club.league;

              return (
                <div
                  key={club.id}
                  className={`group rounded-2xl border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between overflow-hidden relative ${
                    club.is_active
                      ? 'bg-gradient-to-b from-[#1D2436] to-[#161B28] border-white/[0.07] hover:border-cyan-400/50 hover:shadow-cyan-500/10'
                      : 'bg-gradient-to-b from-[#261920] via-[#1B1F2E] to-[#151924] border-rose-500/20 hover:border-rose-500/50 hover:shadow-rose-500/10'
                  }`}
                >
                  {/* Garis Aksentuasi Atas */}
                  <div
                    className={`h-[2px] w-full bg-gradient-to-r opacity-65 group-hover:opacity-100 transition-opacity duration-300 ${
                      club.is_active
                        ? 'from-blue-500/75 via-cyan-400/65 to-transparent'
                        : 'from-rose-500/85 via-red-400/45 to-transparent'
                    }`}
                  />

                  <div className="p-5 space-y-4">
                    {/* BADGE KOTA & STATUS PARTISIPASI */}
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`inline-flex items-center gap-1.5 bg-[#0F1420]/90 border text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm transition-colors duration-300 ${
                          club.is_active
                            ? 'border-blue-400/20 group-hover:border-cyan-400/45'
                            : 'border-rose-500/25 group-hover:border-rose-500/50'
                        }`}
                      >
                        <MapPin
                          className={`w-3.5 h-3.5 shrink-0 ${
                            club.is_active ? 'text-cyan-400' : 'text-rose-400'
                          }`}
                        />
                        <span className="truncate max-w-[110px]">{club.city}</span>
                      </div>

                      {club.is_active ? (
                        <span className="text-[10px] font-extrabold text-emerald-300 bg-gradient-to-r from-emerald-500/15 to-teal-500/10 px-2.5 py-1 rounded-lg border border-emerald-400/30 shrink-0">
                          Liga 1
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold text-rose-300 bg-gradient-to-r from-rose-500/15 to-red-500/10 px-2.5 py-1 rounded-lg border border-rose-500/30 shrink-0">
                          {club.last_season ? `Degradasi ${club.last_season}` : 'Alumni'}
                        </span>
                      )}
                    </div>

                    {/* PROFIL KLUB & LOGO */}
                    <div className="flex items-center gap-3.5 pt-1">
                      <div
                        className={`w-14 h-14 bg-gradient-to-b from-[#141A29] to-[#0B0F19] rounded-xl border p-2 overflow-hidden flex items-center justify-center shrink-0 shadow-md transition-colors duration-300 ${
                          club.is_active
                            ? 'border-white/10 group-hover:border-cyan-400/50'
                            : 'border-rose-500/25 group-hover:border-rose-500/60'
                        }`}
                      >
                        <ClubLogoAvatar
                          logo={club.logo}
                          code={club.code}
                          name={club.name}
                        />
                      </div>

                      <div className="overflow-hidden space-y-1 min-w-0">
                        <h3
                          className={`text-sm font-extrabold text-white truncate transition-colors duration-300 ${
                            club.is_active
                              ? 'group-hover:text-cyan-300'
                              : 'group-hover:text-rose-300'
                          }`}
                        >
                          {club.name.toUpperCase()}
                        </h3>
                        <p className="text-[11px] text-slate-300/80 truncate">
                          {seasonSummary}
                        </p>
                      </div>
                    </div>

                    {/* METADATA STADION & TAHUN BERDIRI */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                      <div className="bg-[#0F1420]/85 p-2.5 rounded-xl border border-white/[0.04]">
                        <p className="text-[9px] font-bold text-textSecondary uppercase flex items-center gap-1">
                          <Landmark className="w-2.5 h-2.5 text-emerald-400" /> Stadion
                        </p>
                        <p
                          className="font-extrabold text-emerald-400 mt-0.5 truncate"
                          title={club.stadium}
                        >
                          {club.stadium}
                        </p>
                      </div>

                      <div className="bg-[#0F1420]/85 p-2.5 rounded-xl border border-white/[0.04]">
                        <p className="text-[9px] font-bold text-textSecondary uppercase flex items-center gap-1">
                          <Calendar className="w-2.5 h-2.5 text-cyan-400" /> Berdiri
                        </p>
                        <p className="font-bold text-white mt-0.5 truncate">
                          {club.founded_year !== '-' ? `Tahun ${club.founded_year}` : '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* TOMBOL AKSI PENUH */}
                  <Link
                    href={`/klub/${club.slug}`}
                    className={`bg-[#0F1420]/95 border-t border-white/[0.07] p-3 text-center text-xs font-extrabold text-white transition-all duration-300 ease-out flex items-center justify-center gap-1.5 group/btn ${
                      club.is_active
                        ? 'hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500'
                        : 'hover:bg-gradient-to-r hover:from-rose-500 hover:to-red-600 hover:text-white'
                    }`}
                  >
                    <span>Lihat Profil Klub</span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-all duration-300 ease-out ${
                        club.is_active
                          ? 'text-cyan-400 group-hover/btn:text-white'
                          : 'text-rose-400 group-hover/btn:text-white'
                      }`}
                    />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}