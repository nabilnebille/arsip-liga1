'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Trophy,
  Flame,
  ShieldCheck,
  ArrowUpRight,
  Calendar,
  ArrowUp,
  ArrowDown,
  X,
  RotateCcw,
} from 'lucide-react';
import { FilterSelect, FilterOption } from '@/components/FilterSelect';

export interface StandingItem {
  id: string;
  season: string;
  position: number;
  club_name: string;
  club_slug: string;
  club_code: string;
  club_logo: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
  form: string[];
  is_promoted?: boolean | null;
  is_relegated?: boolean | null;
}

interface StandingsClientProps {
  standings: StandingItem[];
  seasons: string[];
}

const ZONE_OPTIONS: FilterOption[] = [
  { label: 'Semua Zona & Status', value: 'ALL' },
  { label: 'Puncak Klasemen / Juara (#1)', value: 'CHAMPION' },
  { label: 'Zona Kompetisi Asia (#2 - #3)', value: 'ASIA' },
  { label: 'Klub Promosi Musim Ini (↑)', value: 'PROMOTED' },
  { label: 'Zona Degradasi (↓)', value: 'RELEGATION' },
];

function ClubAvatar({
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
      <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#141A29] to-[#0B0F19] border border-white/10 group-hover/club:border-cyan-400/45 p-1 flex items-center justify-center shrink-0 transition">
        <img
          src={logo}
          alt={name}
          onError={() => setHasError(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-cyan-400/30 text-[10px] font-black text-cyan-300 flex items-center justify-center shrink-0 tracking-wider">
      {code.slice(0, 3).toUpperCase()}
    </span>
  );
}

export default function StandingsClient({
  standings,
  seasons,
}: StandingsClientProps) {
  const defaultSeason = seasons[0] || '2025/2026';
  const [selectedSeason, setSelectedSeason] = useState<string>(defaultSeason);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedZone, setSelectedZone] = useState<string>('ALL');

  const seasonOptions: FilterOption[] = useMemo(
    () =>
      seasons.map((season) => ({
        label: `Musim ${season}`,
        value: season,
      })),
    [seasons]
  );

  // Urutan musim secara kronologis (terlama -> terbaru) untuk melacak promosi & degradasi
  const chronologicalSeasons = useMemo(() => {
    return [...seasons].sort((a, b) => a.localeCompare(b));
  }, [seasons]);

  // Set klub pada musim sebelumnya & musim sesudahnya
  const { prevSeasonClubs, nextSeasonClubs, hasPrevSeason, hasNextSeason } = useMemo(() => {
    const currentIdx = chronologicalSeasons.indexOf(selectedSeason);
    const prevSeason = currentIdx > 0 ? chronologicalSeasons[currentIdx - 1] : null;
    const nextSeason =
      currentIdx >= 0 && currentIdx < chronologicalSeasons.length - 1
        ? chronologicalSeasons[currentIdx + 1]
        : null;

    const prevSet = new Set<string>();
    const nextSet = new Set<string>();

    if (prevSeason) {
      standings
        .filter((s) => s.season === prevSeason)
        .forEach((s) => prevSet.add(s.club_name.toLowerCase().trim()));
    }

    if (nextSeason) {
      standings
        .filter((s) => s.season === nextSeason)
        .forEach((s) => nextSet.add(s.club_name.toLowerCase().trim()));
    }

    return {
      prevSeasonClubs: prevSet,
      nextSeasonClubs: nextSet,
      hasPrevSeason: Boolean(prevSeason && prevSet.size > 0),
      hasNextSeason: Boolean(nextSeason && nextSet.size > 0),
    };
  }, [standings, chronologicalSeasons, selectedSeason]);

  // Filter data sesuai musim yang dipilih & urutkan berdasarkan posisi / poin
  const seasonStandings = useMemo(() => {
    const bySeason = standings.filter((item) => item.season === selectedSeason);

    const sorted = [...bySeason].sort((a, b) => {
      if (a.position && b.position && a.position !== b.position) {
        return a.position - b.position;
      }
      if (b.points !== a.points) return b.points - a.points;
      if (b.goal_difference !== a.goal_difference) {
        return b.goal_difference - a.goal_difference;
      }
      return b.goals_for - a.goals_for;
    });

    const seen = new Set<string>();
    const unique: StandingItem[] = [];
    for (const row of sorted) {
      const key = row.club_name.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push({
          ...row,
          position: unique.length + 1,
        });
      }
    }

    return unique;
  }, [standings, selectedSeason]);

  // Rapor ringkas musim terpilih
  const seasonReport = useMemo(() => {
    if (seasonStandings.length === 0) return null;

    const leader = seasonStandings[0];
    const bestAttack = [...seasonStandings].sort(
      (a, b) => b.goals_for - a.goals_for
    )[0];
    const bestDefense = [...seasonStandings].sort(
      (a, b) => a.goals_against - b.goals_against
    )[0];

    return { leader, bestAttack, bestDefense };
  }, [seasonStandings]);

  const totalTeamsInSeason = seasonStandings.length;
  const relegationThreshold =
    totalTeamsInSeason >= 16 ? totalTeamsInSeason - 2 : Math.max(totalTeamsInSeason - 2, 4);

  // Logika untuk dropdown filter zona & status
  const filteredStandings = useMemo(() => {
    return seasonStandings.filter((row) => {
      const term = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !term ||
        row.club_name.toLowerCase().includes(term) ||
        row.club_code.toLowerCase().includes(term);

      const normalizedName = row.club_name.toLowerCase().trim();
      const autoPromoted = hasPrevSeason && !prevSeasonClubs.has(normalizedName);
      const autoRelegated = hasNextSeason
        ? !nextSeasonClubs.has(normalizedName)
        : row.position >= relegationThreshold;

      const isPromoted =
        typeof row.is_promoted === 'boolean' ? row.is_promoted : autoPromoted;
      const isRelegated =
        typeof row.is_relegated === 'boolean' ? row.is_relegated : autoRelegated;

      let matchesZone = true;
      if (selectedZone === 'CHAMPION') {
        matchesZone = row.position === 1;
      } else if (selectedZone === 'ASIA') {
        matchesZone = row.position >= 2 && row.position <= 3;
      } else if (selectedZone === 'PROMOTED') {
        matchesZone = isPromoted;
      } else if (selectedZone === 'RELEGATION') {
        matchesZone = isRelegated;
      }

      return matchesSearch && matchesZone;
    });
  }, [
    seasonStandings,
    searchQuery,
    selectedZone,
    hasPrevSeason,
    hasNextSeason,
    prevSeasonClubs,
    nextSeasonClubs,
    relegationThreshold,
  ]);

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    selectedZone !== 'ALL' ||
    selectedSeason !== defaultSeason;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedZone('ALL');
    setSelectedSeason(defaultSeason);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ==================== 1. HEADER PAGE ==================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] p-6 md:p-7 rounded-3xl border border-white/[0.08] relative overflow-hidden shadow-xl shadow-black/25">
        {/* Garis Aksentuasi Atas */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/70 via-cyan-400/75 to-transparent pointer-events-none" />

        {/* Ambient Glow */}
        <div className="absolute -right-12 -top-12 w-72 h-72 bg-amber-400/12 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-16 w-64 h-64 bg-cyan-400/12 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-300 bg-[#0F1420]/90 border border-cyan-400/30 px-3 py-1 rounded-full shadow-sm shadow-cyan-500/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            BRI Liga 1 Database
          </span>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-2.5 bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
            Klasemen &amp; Rapor Liga 1
          </h1>

          <p className="text-xs sm:text-sm text-slate-300/85 mt-1 max-w-xl leading-relaxed">
            Rekapitulasi peringkat, status promosi-degradasi, dan rapor performa klub musim{' '}
            <span className="font-bold text-cyan-300">{selectedSeason}</span>.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-gradient-to-b from-[#151C2E] to-[#0F1420] px-4 py-3 rounded-2xl border border-white/[0.08] shadow-md shrink-0 relative z-10">
          <div className="text-center">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
              Musim Arsip
            </p>
            <p className="text-lg font-black bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              {selectedSeason}
            </p>
          </div>
          <div className="h-7 w-[1px] bg-white/10" />
          <div className="text-center">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
              Peserta
            </p>
            <p className="text-lg font-black text-white">{seasonStandings.length} Klub</p>
          </div>
        </div>
      </div>

      {/* ==================== 2. SEARCH & FILTER BAR SERAGAM ==================== */}
      <div className="filter-bar-arsip relative z-30 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          {/* Kolom Pencarian */}
          <div className="relative">
            <Search className="w-4 h-4 text-cyan-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama klub..."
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

          {/* Dropdown Musim Kustom */}
          <FilterSelect
            value={selectedSeason}
            onChange={setSelectedSeason}
            options={seasonOptions}
            placeholder="Pilih Musim"
            icon={<Calendar className="w-3.5 h-3.5 text-cyan-400/80" />}
          />

          {/* Dropdown Zona & Status Kustom */}
          <FilterSelect
            value={selectedZone}
            onChange={setSelectedZone}
            options={ZONE_OPTIONS}
            placeholder="Semua Zona & Status"
          />
        </div>

        {/* Bar Ringkasan & Tombol Reset saat Filter Aktif */}
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/[0.06] text-xs">
            <span className="text-slate-400">
              Menampilkan{' '}
              <strong className="font-extrabold text-cyan-300">
                {filteredStandings.length}
              </strong>{' '}
              klub pada musim <strong className="text-white">{selectedSeason}</strong>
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

      {/* ==================== 3. RAPOR RINGKAS MUSIM TERPILIH ==================== */}
      {seasonReport && (
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Puncak Klasemen */}
          <div className="group bg-gradient-to-b from-[#1E2436] to-[#161B28] rounded-2xl border border-amber-400/20 hover:border-amber-400/45 p-4 flex items-center justify-between gap-3 relative overflow-hidden shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-yellow-300/40 to-transparent pointer-events-none" />
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-3 min-w-0 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400/20 to-yellow-500/10 border border-amber-400/35 flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/10">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                  Puncak Klasemen
                </p>
                <p className="text-sm font-black text-white truncate group-hover:text-amber-300 transition">
                  {seasonReport.leader.club_name}
                </p>
              </div>
            </div>
            <span className="relative z-10 text-xs font-black text-amber-300 bg-amber-500/10 border border-amber-400/30 px-2.5 py-1 rounded-lg shrink-0">
              {seasonReport.leader.points} Pts
            </span>
          </div>

          {/* Serangan Terbaik */}
          <div className="group bg-gradient-to-b from-[#1E2436] to-[#161B28] rounded-2xl border border-orange-400/20 hover:border-orange-400/45 p-4 flex items-center justify-between gap-3 relative overflow-hidden shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-orange-500/80 via-rose-400/40 to-transparent pointer-events-none" />
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-3 min-w-0 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-rose-500/10 border border-orange-400/35 flex items-center justify-center shrink-0 shadow-sm shadow-orange-500/10">
                <Flame className="w-5 h-5 text-orange-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                  Serangan Terbaik
                </p>
                <p className="text-sm font-black text-white truncate group-hover:text-orange-300 transition">
                  {seasonReport.bestAttack.club_name}
                </p>
              </div>
            </div>
            <span className="relative z-10 text-xs font-black text-orange-300 bg-orange-500/10 border border-orange-400/30 px-2.5 py-1 rounded-lg shrink-0">
              {seasonReport.bestAttack.goals_for} Gol
            </span>
          </div>

          {/* Pertahanan Terbaik */}
          <div className="group bg-gradient-to-b from-[#1E2436] to-[#161B28] rounded-2xl border border-emerald-400/20 hover:border-emerald-400/45 p-4 flex items-center justify-between gap-3 relative overflow-hidden shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-teal-300/40 to-transparent pointer-events-none" />
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-3 min-w-0 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-400/35 flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/10">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                  Pertahanan Terbaik
                </p>
                <p className="text-sm font-black text-white truncate group-hover:text-emerald-300 transition">
                  {seasonReport.bestDefense.club_name}
                </p>
              </div>
            </div>
            <span className="relative z-10 text-xs font-black text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-2.5 py-1 rounded-lg shrink-0">
              {seasonReport.bestDefense.goals_against} Kebobolan
            </span>
          </div>
        </div>
      )}

      {/* ==================== 4. TABEL KLASEMEN & RAPOR ==================== */}
      <div className="relative z-10 bg-gradient-to-b from-[#1C2335] via-[#1A1F2E] to-[#141927] rounded-3xl border border-white/[0.08] overflow-hidden shadow-xl shadow-black/25">
        {/* Garis Aksentuasi Atas Tabel */}
        <div className="h-[2px] w-full bg-gradient-to-r from-amber-400/65 via-cyan-400/65 to-emerald-400/65 pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-white/[0.07] bg-[#0F1420]/70">
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
              Juara
            </span>
            <span className="inline-flex items-center gap-2 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
              Zona Asia
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
              <ArrowUp className="w-3.5 h-3.5" />
              Promosi
            </span>
            <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
              <ArrowDown className="w-3.5 h-3.5" />
              Degradasi
            </span>
          </div>

          <span className="text-[11px] font-semibold text-textSecondary">
            Klik nama klub untuk melihat profil sejarah
          </span>
        </div>

        {filteredStandings.length === 0 ? (
          <div className="p-12 text-center text-textSecondary space-y-2">
            <Trophy className="w-10 h-10 mx-auto text-white/20 mb-2" />
            <p className="text-sm font-bold text-white">Data Klasemen Tidak Ditemukan</p>
            <p className="text-xs">
              Tidak ada klub yang sesuai dengan filter atau musim yang dipilih.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset filter klasemen</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-white/[0.07] text-[10px] font-extrabold uppercase tracking-wider text-textSecondary bg-[#0F1420]/55">
                  <th className="py-3.5 pl-6 pr-3 w-14 text-center">POS</th>
                  <th className="py-3.5 px-3">KLUB &amp; STATUS MUSIM</th>
                  <th className="py-3.5 px-2 text-center">MAIN</th>
                  <th className="py-3.5 px-2 text-center text-emerald-400">M</th>
                  <th className="py-3.5 px-2 text-center text-amber-400">S</th>
                  <th className="py-3.5 px-2 text-center text-rose-400">K</th>
                  <th className="py-3.5 px-2 text-center">GM</th>
                  <th className="py-3.5 px-2 text-center">GK</th>
                  <th className="py-3.5 px-2 text-center">SG</th>
                  <th className="py-3.5 px-3 text-center">POIN</th>
                  <th className="py-3.5 pl-3 pr-6 text-center">FORM 5 LAGA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {filteredStandings.map((row) => {
                  const normalizedName = row.club_name.toLowerCase().trim();
                  const isChampion = row.position === 1;
                  const isAsiaZone = row.position >= 2 && row.position <= 3;

                  const autoPromoted = hasPrevSeason && !prevSeasonClubs.has(normalizedName);
                  const autoRelegated = hasNextSeason
                    ? !nextSeasonClubs.has(normalizedName)
                    : row.position >= relegationThreshold;

                  const isPromoted =
                    typeof row.is_promoted === 'boolean' ? row.is_promoted : autoPromoted;
                  const isRelegated =
                    typeof row.is_relegated === 'boolean' ? row.is_relegated : autoRelegated;

                  const rowBg = isChampion
                    ? 'bg-gradient-to-r from-amber-500/[0.09] via-amber-500/[0.03] to-transparent hover:from-amber-500/[0.14]'
                    : isAsiaZone
                    ? 'bg-gradient-to-r from-cyan-500/[0.07] via-blue-500/[0.02] to-transparent hover:from-cyan-500/[0.12]'
                    : isRelegated
                    ? 'bg-gradient-to-r from-rose-500/[0.08] via-rose-500/[0.02] to-transparent hover:from-rose-500/[0.13]'
                    : 'hover:bg-white/[0.03]';

                  const posBadge = isChampion
                    ? 'bg-gradient-to-br from-amber-400/30 to-yellow-600/20 text-amber-300 border-amber-400/50 shadow-sm shadow-amber-500/20'
                    : isAsiaZone
                    ? 'bg-gradient-to-br from-blue-500/25 to-cyan-500/15 text-cyan-300 border-cyan-400/45 shadow-sm shadow-cyan-500/15'
                    : isRelegated
                    ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                    : 'bg-[#0F1420] text-textSecondary border-white/10';

                  const pointsBadge = isChampion
                    ? 'bg-gradient-to-b from-amber-500/20 to-amber-500/10 border-amber-400/40 text-amber-300'
                    : isAsiaZone
                    ? 'bg-gradient-to-b from-cyan-500/15 to-blue-500/10 border-cyan-400/30 text-cyan-200'
                    : 'bg-[#0F1420]/90 border-white/[0.08] text-white';

                  return (
                    <tr
                      key={`${row.season}-${row.club_name}-${row.position}`}
                      className={`group transition-colors ${rowBg}`}
                    >
                      <td className="py-3.5 pl-6 pr-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-full border text-[11px] font-black ${posBadge}`}
                        >
                          {row.position}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/klub/${row.club_slug}`}
                            className="inline-flex items-center gap-3 group/club"
                          >
                            <ClubAvatar
                              logo={row.club_logo}
                              code={row.club_code}
                              name={row.club_name}
                            />
                            <span className="font-extrabold text-white group-hover/club:text-cyan-300 transition">
                              {row.club_name}
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-textSecondary opacity-0 group-hover/club:opacity-100 group-hover/club:text-cyan-300 transition" />
                          </Link>

                          {isPromoted && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 rounded-md">
                              <ArrowUp className="w-2.5 h-2.5" /> Promosi
                            </span>
                          )}

                          {isRelegated && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-rose-300 bg-rose-500/15 border border-rose-400/30 px-2 py-0.5 rounded-md">
                              <ArrowDown className="w-2.5 h-2.5" /> Degradasi
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-2 text-center font-semibold text-slate-300">
                        {row.played}
                      </td>
                      <td className="py-3.5 px-2 text-center font-extrabold text-emerald-400">
                        {row.won}
                      </td>
                      <td className="py-3.5 px-2 text-center font-extrabold text-amber-400">
                        {row.drawn}
                      </td>
                      <td className="py-3.5 px-2 text-center font-extrabold text-rose-400">
                        {row.lost}
                      </td>
                      <td className="py-3.5 px-2 text-center font-semibold text-slate-300">
                        {row.goals_for}
                      </td>
                      <td className="py-3.5 px-2 text-center font-semibold text-slate-300">
                        {row.goals_against}
                      </td>
                      <td className="py-3.5 px-2 text-center font-bold text-white">
                        {row.goal_difference > 0
                          ? `+${row.goal_difference}`
                          : row.goal_difference}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-block min-w-[38px] border px-2.5 py-1 rounded-lg font-black ${pointsBadge}`}
                        >
                          {row.points}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-6">
                        <div className="flex items-center justify-center gap-1.5">
                          {row.form.length > 0 ? (
                            row.form.slice(0, 5).map((res, idx) => {
                              const code = res.toUpperCase();
                              const pillStyle =
                                code === 'W' || code === 'M'
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40 shadow-sm shadow-emerald-500/10'
                                  : code === 'D' || code === 'S'
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40 shadow-sm shadow-amber-500/10'
                                  : 'bg-rose-500/20 text-rose-300 border-rose-400/40 shadow-sm shadow-rose-500/10';

                              return (
                                <span
                                  key={idx}
                                  className={`w-5 h-5 rounded-full border text-[10px] font-black flex items-center justify-center ${pillStyle}`}
                                >
                                  {code}
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-[11px] text-textSecondary">-</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}