'use client';

import HistoryHighlightCard from './HistoryHighlightCard';
import React, { useState } from 'react';
import Link from 'next/link';
import {
  Trophy,
  Flame,
  Award,
  TrendingUp,
  ChevronRight,
  ChevronLeft,
  ArrowUpRight,
  Shield,
  User,
  Crown,
  Shirt,
  Users,
  BarChart3,
} from 'lucide-react';

export interface StandingRow {
  rank: number;
  club_name: string;
  club_slug: string;
  club_code: string;
  club_logo?: string;
  points: number;
  played?: number;
  form?: string[];
}

export interface PlayerStatRow {
  id: string;
  slug: string;
  name: string;
  club_name: string;
  photo?: string;
  value: number;
}

export interface FeaturedLegend {
  id: string;
  slug: string;
  name: string;
  position: string;
  era: string;
  career_goals: number;
  iconic_clubs: string[];
  legacy_quote: string;
}

export interface HomeDashboardProps {
  counts: {
    clubs: number;
    players: number;
    legends: number;
    jerseys: number;
  };
  topStandings: StandingRow[];
  topScorers: PlayerStatRow[];
  topAssists: PlayerStatRow[];
  featuredLegends: FeaturedLegend[];
}

interface SeasonTrendPoint {
  season: string;
  goals: number;
  matches: number;
  avgPerMatch: string;
  champion: string;
  topScorer: string;
}

const SEASON_TRENDS: SeasonTrendPoint[] = [
  {
    season: '2017',
    goals: 815,
    matches: 306,
    avgPerMatch: '2.66',
    champion: 'Bhayangkara FC',
    topScorer: 'Sylvano Comvalius (37 Gol)',
  },
  {
    season: '2018',
    goals: 836,
    matches: 306,
    avgPerMatch: '2.73',
    champion: 'Persija Jakarta',
    topScorer: 'Aleksandar Rakic (21 Gol)',
  },
  {
    season: '2019',
    goals: 862,
    matches: 306,
    avgPerMatch: '2.82',
    champion: 'Bali United',
    topScorer: 'Marko Simic (28 Gol)',
  },
  {
    season: '2021/22',
    goals: 801,
    matches: 306,
    avgPerMatch: '2.62',
    champion: 'Bali United',
    topScorer: 'Ilija Spasojevic (23 Gol)',
  },
  {
    season: '2022/23',
    goals: 824,
    matches: 306,
    avgPerMatch: '2.69',
    champion: 'PSM Makassar',
    topScorer: 'Matheus Pato (25 Gol)',
  },
  {
    season: '2023/24',
    goals: 894,
    matches: 314,
    avgPerMatch: '2.85',
    champion: 'Persib Bandung',
    topScorer: 'David da Silva (30 Gol)',
  },
  {
    season: '2024/25',
    goals: 912,
    matches: 306,
    avgPerMatch: '2.98',
    champion: 'Persib Bandung',
    topScorer: 'Alex Martins (26 Gol)',
  },
  {
    season: '2025/26',
    goals: 846,
    matches: 306,
    avgPerMatch: '2.76',
    champion: 'Persib Bandung',
    topScorer: 'David da Silva (24 Gol)',
  },
  {
    season: '2026/27',
    goals: 312,
    matches: 99,
    avgPerMatch: '3.15',
    champion: 'Berlangsung',
    topScorer: 'Top Skor Pekan 11',
  },
];

function SafePlayerAvatar({ photo, name }: { photo?: string; name: string }) {
  const [hasError, setHasError] = useState(false);

  if (photo && !hasError) {
    return (
      <img
        src={photo}
        alt={name}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover object-top"
      />
    );
  }

  return <User className="w-4 h-4 text-textSecondary" />;
}

function SafeClubBadge({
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
        className="w-6 h-6 object-contain shrink-0"
      />
    );
  }

  return (
    <span className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500/25 to-cyan-500/15 border border-accentBlue/35 text-[9px] font-black text-cyan-300 flex items-center justify-center shrink-0">
      {code.slice(0, 4).toUpperCase()}
    </span>
  );
}

export default function HomeDashboardClient({
  counts,
  topStandings,
  topScorers,
  topAssists,
  featuredLegends,
}: HomeDashboardProps) {
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState<number>(6); // Default sorot 2024/25 puncak gol
  const [legendIdx, setLegendIdx] = useState<number>(0);

  const activeTrend = SEASON_TRENDS[selectedSeasonIdx];
  const activeLegend =
    featuredLegends.length > 0
      ? featuredLegends[legendIdx % featuredLegends.length]
      : null;

  // Hitung pekan & total pertandingan musim 2026/2027 secara otomatis dari klasemen teratas
  const currentWeek = topStandings[0]?.played ?? 11;
  const totalMatches = currentWeek * 9;

  // Hitung koordinat titik grafik SVG (Lebar 800, Tinggi 200)
  const chartWidth = 800;
  const chartHeight = 200;
  const padX = 36;
  const padTop = 24;
  const padBottom = 26;
  const maxGoals = 1000;

  const points = SEASON_TRENDS.map((item, idx) => {
    const x =
      padX +
      (idx * (chartWidth - padX * 2)) / (SEASON_TRENDS.length - 1);
    const y =
      padTop +
      ((maxGoals - item.goals) / maxGoals) * (chartHeight - padTop - padBottom);
    return { x, y, ...item };
  });

  // Buat kurva mulus (Cubic Bezier) antar titik
  const smoothPath = points.reduce((acc, point, idx, arr) => {
    if (idx === 0) return `M ${point.x} ${point.y}`;
    const prev = arr[idx - 1];
    const cpX = (prev.x + point.x) / 2;
    return `${acc} C ${cpX} ${prev.y}, ${cpX} ${point.y}, ${point.x} ${point.y}`;
  }, '');

  const areaPath = `${smoothPath} L ${points[points.length - 1].x} ${
    chartHeight - padBottom
  } L ${points[0].x} ${chartHeight - padBottom} Z`;

  return (
    <div className="space-y-6 pb-12">
      {/* ==================== 1. HERO BANNER INTERAKTIF ==================== */}
      <div className="bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] rounded-3xl border border-white/[0.08] p-6 md:p-8 relative overflow-hidden shadow-xl shadow-black/25">
        {/* Garis Aksentuasi Atas */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-blue-400/70 to-transparent pointer-events-none" />

        {/* Ambient Glow Multi-Warna */}
        <div className="absolute -right-14 -top-16 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -bottom-20 w-72 h-72 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 bottom-0 w-56 h-56 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[#0F1420]/90 border border-cyan-400/30 px-3.5 py-1.5 rounded-full text-xs font-bold text-cyan-300 shadow-sm shadow-cyan-500/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34D399]" />
              <span>Musim 2026/2027 Sedang Berlangsung</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
              ARSIP &amp; STATISTIK LIGA 1 INDONESIA
            </h1>

            <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
              Jelajahi rekam jejak performa pemain aktif &amp; legenda, sejarah klub,
              evolusi jersey, dan analisis statistik sepak bola kasta tertinggi Indonesia.
            </p>

            {/* Quick Action Links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/pemain"
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-extrabold px-4.5 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-500/25 hover:-translate-y-0.5"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Jelajahi Pemain</span>
              </Link>
              <Link
                href="/klub"
                className="inline-flex items-center gap-1.5 bg-[#0F1420]/90 hover:bg-[#141B2D] hover:border-blue-400/50 text-white border border-white/[0.1] text-xs font-bold px-4 py-2.5 rounded-xl transition-all hover:-translate-y-0.5"
              >
                <Shield className="w-3.5 h-3.5 text-blue-400" />
                <span>Direktori Klub</span>
              </Link>
              <Link
                href="/jersey"
                className="inline-flex items-center gap-1.5 bg-[#0F1420]/90 hover:bg-[#141B2D] hover:border-amber-400/50 text-white border border-white/[0.1] text-xs font-bold px-4 py-2.5 rounded-xl transition-all hover:-translate-y-0.5"
              >
                <Shirt className="w-3.5 h-3.5 text-amber-400" />
                <span>Galeri Jersey</span>
              </Link>
            </div>
          </div>

          {/* 3 Kartu Sorotan Musim di Sisi Kanan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
            <Link
              href="/klub/persib-bandung"
              className="group bg-gradient-to-b from-[#151C2E] to-[#0F1420] hover:border-amber-400/50 rounded-2xl border border-amber-400/20 p-4 text-center transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/10 relative overflow-hidden"
            >
              <div className="absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                Juara Bertahan
              </p>
              <p className="text-sm sm:text-base font-black text-white mt-1.5 group-hover:text-amber-300 transition">
                Persib Bandung
              </p>
              <span className="text-[10px] text-amber-400 font-bold mt-0.5 block">
                Three-peat (2023/24–2025/26)
              </span>
            </Link>

            <Link
              href={
                topScorers[0]
                  ? `/pemain/${topScorers[0].slug}`
                  : '/pemain'
              }
              className="group bg-gradient-to-b from-[#151C2E] to-[#0F1420] hover:border-cyan-400/50 rounded-2xl border border-blue-400/20 p-4 text-center transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/10 relative overflow-hidden"
            >
              <div className="absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                Top Skor Sementara
              </p>
              <p className="text-sm sm:text-base font-black bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent mt-1.5">
                {topScorers[0]?.value || 10} Gol
              </p>
              <span className="text-[10px] text-slate-300 font-semibold mt-0.5 block truncate max-w-[130px] mx-auto">
                {topScorers[0]?.name || 'David da Silva'}
              </span>
            </Link>

            <Link
              href="/klasemen"
              className="group bg-gradient-to-b from-[#151C2E] to-[#0F1420] hover:border-emerald-400/50 rounded-2xl border border-emerald-400/20 p-4 text-center transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/10 relative overflow-hidden"
            >
              <div className="absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                Total Pertandingan
              </p>
              <p className="text-sm sm:text-base font-black text-white mt-1.5 group-hover:text-emerald-300 transition">
                {totalMatches} Laga
              </p>
              <span className="text-[10px] text-emerald-400 font-bold mt-0.5 block">
                Pekan ke-{currentWeek}
              </span>
            </Link>
          </div>
        </div>

        {/* Strip Ringkasan Jumlah Database Real-Time */}
        <div className="mt-6 pt-5 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
          <Link
            href="/klub"
            className="flex items-center justify-between bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-blue-500/15 hover:to-[#0F1420] border border-white/[0.06] hover:border-blue-400/45 rounded-xl px-3.5 py-2.5 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-400/25 flex items-center justify-center">
                <Shield className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <span className="text-xs font-semibold text-textSecondary group-hover:text-white transition">
                Klub Peserta
              </span>
            </div>
            <span className="text-sm font-black text-white group-hover:text-blue-300 transition">
              {counts.clubs}
            </span>
          </Link>

          <Link
            href="/pemain"
            className="flex items-center justify-between bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-emerald-500/15 hover:to-[#0F1420] border border-white/[0.06] hover:border-emerald-400/45 rounded-xl px-3.5 py-2.5 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <span className="text-xs font-semibold text-textSecondary group-hover:text-white transition">
                Pemain Aktif
              </span>
            </div>
            <span className="text-sm font-black text-white group-hover:text-emerald-300 transition">
              {counts.players}
            </span>
          </Link>

          <Link
            href="/pemain?tab=legend"
            className="flex items-center justify-between bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-amber-500/15 hover:to-[#0F1420] border border-amber-400/20 hover:border-amber-400/50 rounded-xl px-3.5 py-2.5 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <span className="text-xs font-semibold text-textSecondary group-hover:text-white transition">
                Hall of Fame
              </span>
            </div>
            <span className="text-sm font-black text-amber-400">{counts.legends}</span>
          </Link>

          <Link
            href="/jersey"
            className="flex items-center justify-between bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-purple-500/15 hover:to-[#0F1420] border border-white/[0.06] hover:border-purple-400/45 rounded-xl px-3.5 py-2.5 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-400/25 flex items-center justify-center">
                <Shirt className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <span className="text-xs font-semibold text-textSecondary group-hover:text-white transition">
                Arsip Jersey
              </span>
            </div>
            <span className="text-sm font-black text-white group-hover:text-purple-300 transition">
              {counts.jerseys}
            </span>
          </Link>
        </div>
      </div>

      {/* ==================== 2. GRID 3 KOLOM: KLASEMEN, TOP SKOR, TOP ASSIST ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* KOLOM 1: KLASEMEN TOP 5 */}
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-5 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/70 via-yellow-300/30 to-transparent pointer-events-none" />
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <h2 className="text-sm font-extrabold text-white">Klasemen Top 5</h2>
            </div>
            <Link
              href="/klasemen"
              className="text-xs font-bold text-amber-400/90 hover:text-amber-300 transition inline-flex items-center gap-0.5"
            >
              <span>Lengkap</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5 relative z-10">
            {topStandings.map((team, index) => {
              const rankStyle =
                team.rank === 1
                  ? 'bg-gradient-to-br from-amber-400/30 to-yellow-600/20 text-amber-300 border-amber-400/50 shadow-sm shadow-amber-500/15'
                  : team.rank === 2
                  ? 'bg-slate-400/20 text-slate-200 border-slate-400/35'
                  : team.rank === 3
                  ? 'bg-amber-700/25 text-amber-400 border-amber-600/35'
                  : 'bg-[#1A1F2E] text-textSecondary border-white/10';

              return (
                <Link
                  key={`${team.club_slug}-${team.rank}-${index}`}
                  href={`/klub/${team.club_slug}`}
                  className="group flex items-center justify-between gap-3 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-amber-400/40 border border-white/[0.05] rounded-xl px-3.5 py-2.5 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg border text-[11px] font-black flex items-center justify-center shrink-0 ${rankStyle}`}
                    >
                      {team.rank}
                    </span>

                    <SafeClubBadge
                      logo={team.club_logo}
                      code={team.club_code}
                      name={team.club_name}
                    />

                    <span className="text-xs font-bold text-white truncate group-hover:text-amber-300 transition">
                      {team.club_name}
                    </span>
                  </div>

                  <span className="text-xs font-black text-white bg-white/[0.04] border border-white/[0.06] px-2.5 py-1 rounded-lg shrink-0">
                    {team.points}{' '}
                    <span className="text-[10px] font-semibold text-textSecondary">
                      Pts
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* KOLOM 2: TOP SKOR MUSIM INI */}
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-5 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-orange-500/75 via-rose-400/30 to-transparent pointer-events-none" />
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-orange-500/15 border border-orange-400/30 flex items-center justify-center">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
              </div>
              <h2 className="text-sm font-extrabold text-white">Top Skor Musim Ini</h2>
            </div>
            <Link
              href="/pemain"
              className="text-xs font-bold text-orange-400/90 hover:text-orange-300 transition inline-flex items-center gap-0.5"
            >
              <span>Semua</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5 relative z-10">
            {topScorers.map((player, index) => (
              <Link
                key={player.id}
                href={`/pemain/${player.slug}`}
                className="group flex items-center justify-between gap-3 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-orange-400/40 border border-white/[0.05] rounded-xl px-3.5 py-2.5 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-5 text-xs font-black text-center shrink-0 ${
                      index === 0
                        ? 'text-orange-400'
                        : 'text-textSecondary'
                    }`}
                  >
                    {index + 1}
                  </span>

                  <div className="w-8 h-8 rounded-full bg-[#1A1F2E] border border-white/10 group-hover:border-orange-400/40 overflow-hidden flex items-center justify-center shrink-0 transition">
                    <SafePlayerAvatar photo={player.photo} name={player.name} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate group-hover:text-orange-300 transition">
                      {player.name}
                    </p>
                    <p className="text-[10px] text-textSecondary truncate">
                      {player.club_name}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-black text-orange-300 bg-orange-500/10 border border-orange-400/25 px-2.5 py-1 rounded-lg shrink-0">
                  {player.value} Gol
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* KOLOM 3: TOP ASSIST MUSIM INI */}
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-5 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400/75 via-blue-500/30 to-transparent pointer-events-none" />
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-cyan-400/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
                <Award className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <h2 className="text-sm font-extrabold text-white">Top Assist Musim Ini</h2>
            </div>
            <Link
              href="/pemain"
              className="text-xs font-bold text-cyan-400/90 hover:text-cyan-300 transition inline-flex items-center gap-0.5"
            >
              <span>Semua</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5 relative z-10">
            {topAssists.map((player, index) => (
              <Link
                key={player.id}
                href={`/pemain/${player.slug}`}
                className="group flex items-center justify-between gap-3 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-cyan-400/40 border border-white/[0.05] rounded-xl px-3.5 py-2.5 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-5 text-xs font-black text-center shrink-0 ${
                      index === 0
                        ? 'text-cyan-400'
                        : 'text-textSecondary'
                    }`}
                  >
                    {index + 1}
                  </span>

                  <div className="w-8 h-8 rounded-full bg-[#1A1F2E] border border-white/10 group-hover:border-cyan-400/40 overflow-hidden flex items-center justify-center shrink-0 transition">
                    <SafePlayerAvatar photo={player.photo} name={player.name} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate group-hover:text-cyan-300 transition">
                      {player.name}
                    </p>
                    <p className="text-[10px] text-textSecondary truncate">
                      {player.club_name}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-black text-cyan-300 bg-cyan-500/10 border border-cyan-400/25 px-2.5 py-1 rounded-lg shrink-0">
                  {player.value} Assist
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ==================== 3. GRAFIK INTERAKTIF TREN TOTAL GOL ==================== */}
      <div className="bg-gradient-to-br from-[#1C2335] via-[#1A1F2E] to-[#141927] rounded-3xl border border-white/[0.07] p-6 space-y-5 relative overflow-hidden shadow-lg shadow-black/20">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/60 via-cyan-400/60 to-emerald-400/60 pointer-events-none" />
        <div className="absolute right-10 top-6 w-64 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-400/30 flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
              </div>
              <h2 className="text-base font-extrabold text-white">
                Tren Total Gol Liga 1 per Musim
              </h2>
            </div>
            <p className="text-xs text-textSecondary mt-1">
              Klik atau arahkan kursor ke titik musim untuk melihat rincian produktivitas gol (2017 – 2027)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Detail Musim Terpilih */}
            <div className="bg-[#0F1420]/90 border border-blue-400/20 rounded-xl px-3.5 py-2 text-xs flex flex-wrap items-center gap-3 shadow-inner">
              <span className="font-black text-cyan-300">
                Musim {activeTrend.season}
              </span>
              <span className="text-textSecondary">
                Total: <strong className="text-white">{activeTrend.goals} Gol</strong>
              </span>
              <span className="text-textSecondary hidden sm:inline">
                Rasio: <strong className="text-white">{activeTrend.avgPerMatch}/Laga</strong>
              </span>
              <span className="text-textSecondary hidden md:inline">
                Juara: <strong className="text-amber-400">{activeTrend.champion}</strong>
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-gradient-to-r from-emerald-500/15 to-teal-500/10 border border-emerald-400/30 px-3 py-2 rounded-xl">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              +5.4% Produktivitas
            </span>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="w-full overflow-x-auto relative z-10">
          <div className="min-w-[620px]">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight + 24}`}
              className="w-full h-56 overflow-visible"
            >
              <defs>
                <linearGradient id="goalLineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="50%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
                <linearGradient id="goalAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
                  <stop offset="65%" stopColor="#3B82F6" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Garis Grid Horizontal */}
              {[1000, 750, 500, 250, 0].map((val) => {
                const y =
                  padTop +
                  ((maxGoals - val) / maxGoals) *
                    (chartHeight - padTop - padBottom);
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartWidth - padX}
                      y2={y}
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="1"
                    />
                    <text
                      x={padX - 10}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] font-medium"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Area Gradient */}
              <path d={areaPath} fill="url(#goalAreaGrad)" />

              {/* Garis Kurva Gradient */}
              <path
                d={smoothPath}
                fill="none"
                stroke="url(#goalLineGrad)"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Titik Musim Interaktif */}
              {points.map((pt, idx) => {
                const isSelected = idx === selectedSeasonIdx;
                return (
                  <g
                    key={pt.season}
                    onMouseEnter={() => setSelectedSeasonIdx(idx)}
                    onClick={() => setSelectedSeasonIdx(idx)}
                    className="cursor-pointer"
                  >
                    {/* Garis vertikal penanda saat aktif */}
                    {isSelected && (
                      <line
                        x1={pt.x}
                        y1={pt.y}
                        x2={pt.x}
                        y2={chartHeight - padBottom}
                        stroke="rgba(251,191,36,0.45)"
                        strokeDasharray="3 3"
                        strokeWidth="1.5"
                      />
                    )}

                    {/* Area klik transparan agar mudah disentuh */}
                    <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />

                    {/* Lingkaran pendar saat aktif */}
                    {isSelected && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="11"
                        fill="rgba(251,191,36,0.18)"
                      />
                    )}

                    {/* Lingkaran titik */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? '7' : '5'}
                      fill="#1A1F2E"
                      stroke={isSelected ? '#FBBF24' : '#38BDF8'}
                      strokeWidth="2.5"
                    />

                    {/* Label angka gol di atas titik terpilih */}
                    {isSelected && (
                      <text
                        x={pt.x}
                        y={pt.y - 13}
                        textAnchor="middle"
                        className="fill-amber-300 text-[11px] font-extrabold"
                      >
                        {pt.goals}
                      </text>
                    )}

                    {/* Label Musim di Sumbu X */}
                    <text
                      x={pt.x}
                      y={chartHeight + 8}
                      textAnchor="middle"
                      className={`text-[10px] font-bold transition-colors ${
                        isSelected ? 'fill-amber-300' : 'fill-slate-400'
                      }`}
                    >
                      {pt.season}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* ==================== 4. SOROTAN HALL OF FAME & MOMEN SEJARAH ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* KARTU KIRI: HALL OF FAME LEGENDA */}
        <div className="bg-gradient-to-br from-[#231F24] via-[#1A1F2E] to-[#141926] rounded-3xl border border-amber-400/20 hover:border-amber-400/45 p-6 flex flex-col justify-between transition-all relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-yellow-300/30 to-transparent pointer-events-none" />
          <div className="absolute -right-10 -top-10 w-44 h-44 bg-amber-400/12 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-start justify-between gap-4 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 bg-amber-400/10 border border-amber-400/25 px-2.5 py-1 rounded-lg">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  Hall of Fame • Sorotan Legenda
                </span>
              </div>

              {activeLegend ? (
                <>
                  <h3 className="text-xl font-black text-white pt-0.5">
                    {activeLegend.name}
                  </h3>
                  <p className="text-xs text-slate-300">
                    {activeLegend.position} &bull; Era {activeLegend.era}
                    {activeLegend.iconic_clubs.length > 0
                      ? ` • ${activeLegend.iconic_clubs[0]}`
                      : ''}
                  </p>
                  {activeLegend.legacy_quote && (
                    <p className="text-xs text-amber-200/90 italic pt-1 leading-relaxed">
                      &ldquo;{activeLegend.legacy_quote}&rdquo;
                    </p>
                  )}
                </>
              ) : (
                <>
                  <h3 className="text-xl font-black text-white pt-0.5">
                    Arsip Legenda Liga Indonesia
                  </h3>
                  <p className="text-xs text-textSecondary">
                    Telusuri rekam jejak para ikon yang membesarkan kompetisi nasional.
                  </p>
                </>
              )}
            </div>

            {activeLegend && (
              <div className="text-right shrink-0 bg-gradient-to-b from-[#17151C] to-[#0F1420] border border-amber-400/30 rounded-2xl px-4 py-3 shadow-md shadow-amber-500/10">
                <span className="block text-2xl font-black bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent leading-none">
                  {activeLegend.career_goals}
                </span>
                <span className="block text-[10px] font-bold text-textSecondary uppercase mt-1.5">
                  Gol Karier
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3 relative z-10">
            <Link
              href={
                activeLegend
                  ? `/pemain/legend/${encodeURIComponent(activeLegend.slug)}`
                  : '/pemain?tab=legend'
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200 hover:underline transition"
            >
              <span>Buka Profil Legenda</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            {featuredLegends.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setLegendIdx((prev) =>
                      prev === 0 ? featuredLegends.length - 1 : prev - 1
                    )
                  }
                  aria-label="Legenda sebelumnya"
                  className="p-1.5 rounded-lg bg-[#0F1420] hover:bg-amber-400/15 border border-white/[0.08] hover:border-amber-400/35 text-textSecondary hover:text-amber-300 transition cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLegendIdx((prev) => (prev + 1) % featuredLegends.length)
                  }
                  aria-label="Legenda berikutnya"
                  className="p-1.5 rounded-lg bg-[#0F1420] hover:bg-amber-400/15 border border-white/[0.08] hover:border-amber-400/35 text-textSecondary hover:text-amber-300 transition cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* KARTU KANAN: HARI INI DALAM SEJARAH */}
        <div className="h-full">
          <HistoryHighlightCard />
        </div>
      </div>
    </div>
  );
}