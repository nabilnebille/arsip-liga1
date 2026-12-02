'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Trophy,
  Zap,
  Shield,
  Users,
  Calendar,
  User,
  ArrowUpRight,
  BarChart3,
  History,
  Crown,
  Flame,
  Landmark,
  ChevronRight,
} from 'lucide-react';

export interface StatPlayerItem {
  id: string;
  slug: string;
  name: string;
  club_name: string;
  position: string;
  nationality: string;
  age: number;
  photo: string;
  goals: number;
  assists: number;
  appearances: number;
}

export interface ClubSquadStat {
  club_name: string;
  club_slug: string;
  player_count: number;
  total_goals: number;
  avg_age: string;
}

export interface StatisticsClientProps {
  summary: {
    totalGoals: number;
    totalAssists: number;
    avgAge: string;
    totalPlayers: number;
    localPlayers: number;
    foreignPlayers: number;
  };
  topScorers: StatPlayerItem[];
  topAssists: StatPlayerItem[];
  topAppearances: StatPlayerItem[];
  positionBreakdown: { label: string; count: number; percent: number }[];
  topClubStats: ClubSquadStat[];
}

interface EraTimelineItem {
  period: string;
  title: string;
  subtitle: string;
  description: string;
  highlight: string;
}

interface ChampionRecord {
  season: string;
  champion: string;
  championSlug: string;
  runnerUp: string;
  topScorer: string;
  goals: number;
  notes: string;
}

const LIGA_1_TIMELINE: EraTimelineItem[] = [
  {
    period: '1931 – 1994',
    title: 'Era Perserikatan & Galatama',
    subtitle: 'Fondasi Kompetisi Amatir & Semi-Profesional',
    description:
      'Sepak bola nasional terbagi dalam dua jalur: Perserikatan yang berbasis klub daerah dan Galatama sebagai pelopor kompetisi semi-profesional sejak 1979.',
    highlight: 'Dua kutub pembinaan sepak bola Indonesia',
  },
  {
    period: '1994 – 2007',
    title: 'Liga Indonesia (Ligina)',
    subtitle: 'Penyatuan Perserikatan dan Galatama',
    description:
      'PSSI melebur Perserikatan dan Galatama menjadi Liga Indonesia dengan format wilayah Barat dan Timur sebelum melaju ke babak delapan besar dan final.',
    highlight: 'Persib Bandung menjuarai edisi perdana 1994/95',
  },
  {
    period: '2008 – 2015',
    title: 'Indonesia Super League (ISL)',
    subtitle: 'Format Satu Wilayah Penuh Pertama',
    description:
      'Kasta tertinggi beralih ke format kompetisi penuh satu wilayah dengan standar lisensi klub profesional serta kehadiran pemain asing bintang Asia dan dunia.',
    highlight: 'Persipura Jayapura mendominasi dengan 3 gelar ISL',
  },
  {
    period: '2017 – Sekarang',
    title: 'Era BRI Liga 1 Indonesia',
    subtitle: 'Modernisasi Digital, Regulasi U-23 & Penerapan VAR',
    description:
      'Kompetisi kasta tertinggi bertransformasi menjadi Liga 1 dengan sistem promosi-degradasi modern, peningkatan kualitas siaran, dan penerapan teknologi VAR mulai seri championship 2023/24.',
    highlight: 'Rekor 37 gol semusim oleh Sylvano Comvalius (2017)',
  },
];

const LIGA_1_CHAMPIONS: ChampionRecord[] = [
  {
    season: '2017',
    champion: 'Bhayangkara FC',
    championSlug: 'bhayangkara-fc',
    runnerUp: 'Bali United',
    topScorer: 'Sylvano Comvalius (Bali United)',
    goals: 37,
    notes: 'Menang head-to-head pada pekan terakhir dengan koleksi 68 poin.',
  },
  {
    season: '2018',
    champion: 'Persija Jakarta',
    championSlug: 'persija-jakarta',
    runnerUp: 'PSM Makassar',
    topScorer: 'Aleksandar Rakic (PS TIRA)',
    goals: 21,
    notes: 'Mengakhiri penantian gelar liga selama 17 tahun di SUGBK.',
  },
  {
    season: '2019',
    champion: 'Bali United',
    championSlug: 'bali-united',
    runnerUp: 'Persebaya Surabaya',
    topScorer: 'Marko Simic (Persija Jakarta)',
    goals: 28,
    notes: 'Gelar perdana Serdadu Tridatu di kasta tertinggi Indonesia.',
  },
  {
    season: '2020',
    champion: 'Dibatalkan',
    championSlug: 'persib-bandung',
    runnerUp: '-',
    topScorer: 'Wander Luiz (Persib Bandung)',
    goals: 4,
    notes: 'Kompetisi dihentikan pada pekan ke-3 akibat pandemi COVID-19.',
  },
  {
    season: '2021/2022',
    champion: 'Bali United',
    championSlug: 'bali-united',
    runnerUp: 'Persib Bandung',
    topScorer: 'Ilija Spasojevic (Bali United)',
    goals: 23,
    notes: 'Format seri terpusat (bubble) dengan gelar back-to-back Bali United.',
  },
  {
    season: '2022/2023',
    champion: 'PSM Makassar',
    championSlug: 'psm-makassar',
    runnerUp: 'Persija Jakarta',
    topScorer: 'Matheus Pato (Borneo FC)',
    goals: 25,
    notes: 'Mengakhiri puasa gelar 23 tahun Juku Eja sejak era Ligina 1999/00.',
  },
  {
    season: '2023/2024',
    champion: 'Persib Bandung',
    championSlug: 'persib-bandung',
    runnerUp: 'Madura United',
    topScorer: 'David da Silva (Persib Bandung)',
    goals: 30,
    notes: 'Menggunakan format Regular Series & Championship Series serta VAR.',
  },
  {
    season: '2024/2025',
    champion: 'Persib Bandung',
    championSlug: 'persib-bandung',
    runnerUp: 'Dewa United',
    topScorer: 'Alex Martins (Dewa United)',
    goals: 26,
    notes: 'Kembali ke format kompetisi penuh 34 pekan; Persib back-to-back juara.',
  },
];

function SafeAvatar({ photo, name }: { photo?: string; name: string }) {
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

export default function StatisticsAndHistoryClient({
  summary,
  topScorers,
  topAssists,
  topAppearances,
  positionBreakdown,
  topClubStats,
}: StatisticsClientProps) {
  const [activeTab, setActiveTab] = useState<'STATS' | 'HISTORY'>('STATS');
  const [isSwitching, setIsSwitching] = useState(false);

  const handleTabSwitch = (tab: 'STATS' | 'HISTORY') => {
    if (tab === activeTab || isSwitching) return;
    setIsSwitching(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      setActiveTab(tab);
      requestAnimationFrame(() => setIsSwitching(false));
    }, 160);
  };

  const localPercent =
    summary.totalPlayers > 0
      ? Math.round((summary.localPlayers / summary.totalPlayers) * 100)
      : 80;
  const foreignPercent = 100 - localPercent;

  return (
    <div className="space-y-6 pb-12">
      {/* ==================== 1. HEADER PAGE ==================== */}
      <div
        className={`flex flex-col lg:flex-row lg:items-center justify-between gap-5 p-6 md:p-7 rounded-3xl border transition-all duration-500 relative overflow-hidden shadow-xl shadow-black/25 ${
          activeTab === 'STATS'
            ? 'bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] border-white/[0.08]'
            : 'bg-gradient-to-br from-[#251F24] via-[#1A1F2E] to-[#131724] border-amber-400/25'
        }`}
      >
        {/* Garis Aksentuasi Atas */}
        <div
          className={`absolute inset-x-0 top-0 h-[2px] transition-all duration-500 pointer-events-none ${
            activeTab === 'STATS'
              ? 'bg-gradient-to-r from-transparent via-cyan-400/75 to-transparent'
              : 'bg-gradient-to-r from-transparent via-amber-400/80 to-transparent'
          }`}
        />

        {/* Ambient Glow */}
        <div
          className={`absolute -right-12 -top-12 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            activeTab === 'STATS' ? 'bg-blue-500/15' : 'bg-amber-400/15'
          }`}
        />
        <div
          className={`absolute left-1/3 -bottom-16 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            activeTab === 'STATS' ? 'bg-cyan-400/10' : 'bg-orange-500/10'
          }`}
        />

        <div className="relative z-10">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full border transition-colors duration-300 ${
              activeTab === 'STATS'
                ? 'text-cyan-300 bg-[#0F1420]/90 border-cyan-400/30 shadow-sm shadow-cyan-500/10'
                : 'text-amber-300 bg-[#0F1420]/90 border-amber-400/30 shadow-sm shadow-amber-500/10'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                activeTab === 'STATS' ? 'bg-cyan-400' : 'bg-amber-400'
              }`}
            />
            BRI Liga 1 Database
          </span>

          <h1
            className={`text-2xl sm:text-3xl font-black tracking-tight mt-2.5 bg-clip-text text-transparent ${
              activeTab === 'STATS'
                ? 'bg-gradient-to-r from-white via-blue-100 to-cyan-200'
                : 'bg-gradient-to-r from-white via-amber-100 to-amber-300'
            }`}
          >
            {activeTab === 'STATS'
              ? 'Pusat Statistik & Leaderboard'
              : 'Sejarah Liga 1 Indonesia'}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300/85 mt-1 max-w-xl leading-relaxed">
            {activeTab === 'STATS'
              ? 'Agregasi gol, assist, jam terbang pemain, demografi skuad, dan peringkat performa klub Liga 1.'
              : 'Linimasa evolusi kasta tertinggi sepak bola Indonesia, daftar juara, dan rekor bersejarah.'}
          </p>
        </div>

        {/* SLIDING PILL SWITCHER & STATISTIK RINGKAS */}
        <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
          <div className="relative grid grid-cols-2 items-center bg-[#0F1420]/95 p-1.5 rounded-2xl border border-white/[0.08] shadow-inner">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] rounded-xl transition-all duration-300 ease-out ${
                activeTab === 'STATS'
                  ? 'translate-x-0 bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/30'
                  : 'translate-x-full bg-gradient-to-r from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/30'
              }`}
            />

            <button
              type="button"
              onClick={() => handleTabSwitch('STATS')}
              className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors duration-300 cursor-pointer whitespace-nowrap ${
                activeTab === 'STATS'
                  ? 'text-white'
                  : 'text-textSecondary hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 shrink-0" />
              <span>Pusat Statistik</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabSwitch('HISTORY')}
              className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors duration-300 cursor-pointer whitespace-nowrap ${
                activeTab === 'HISTORY'
                  ? 'text-slate-950'
                  : 'text-textSecondary hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5 shrink-0" />
              <span>Sejarah Liga 1</span>
            </button>
          </div>

          <div className="flex items-center gap-4 bg-gradient-to-b from-[#151C2E] to-[#0F1420] px-4 py-2.5 rounded-2xl border border-white/[0.08] shadow-md">
            <div className="text-center">
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                {activeTab === 'STATS' ? 'Total Gol' : 'Era Modern'}
              </p>
              <p className="text-lg font-black text-emerald-400">
                {activeTab === 'STATS'
                  ? summary.totalGoals.toLocaleString('id-ID')
                  : '2017–2026'}
              </p>
            </div>
            <div className="h-7 w-[1px] bg-white/10" />
            <div className="text-center">
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                {activeTab === 'STATS' ? 'Skuad' : 'Edisi Liga 1'}
              </p>
              <p
                className={`text-lg font-black ${
                  activeTab === 'STATS'
                    ? 'bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent'
                    : 'bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent'
                }`}
              >
                {activeTab === 'STATS' ? summary.totalPlayers : '8 Musim'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== KONTEN TAB ==================== */}
      <div
        className={`transition-all duration-300 ${
          isSwitching ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
        }`}
      >
        {activeTab === 'STATS' ? (
          <div className="space-y-6">
            {/* 4 KPI METRIK UTAMA */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-b from-[#1E2538] to-[#161B28] rounded-2xl border border-emerald-400/20 p-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-teal-300/40 to-transparent pointer-events-none" />
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />
                <p className="text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  Total Gol Liga
                </p>
                <p className="text-3xl font-black bg-gradient-to-r from-emerald-300 to-teal-400 bg-clip-text text-transparent mt-1.5">
                  {summary.totalGoals.toLocaleString('id-ID')}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Akumulasi seluruh pencetak gol terdata
                </p>
              </div>

              <div className="bg-gradient-to-b from-[#1E2538] to-[#161B28] rounded-2xl border border-cyan-400/20 p-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/80 via-cyan-400/50 to-transparent pointer-events-none" />
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-cyan-400/10 rounded-full blur-2xl pointer-events-none" />
                <p className="text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  Total Assist
                </p>
                <p className="text-3xl font-black bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent mt-1.5">
                  {summary.totalAssists.toLocaleString('id-ID')}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Kontribusi umpan kunci berbuah gol
                </p>
              </div>

              <div className="bg-gradient-to-b from-[#1E2538] to-[#161B28] rounded-2xl border border-amber-400/20 p-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-yellow-300/40 to-transparent pointer-events-none" />
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
                <p className="text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  Rata-Rata Usia
                </p>
                <p className="text-3xl font-black bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent mt-1.5">
                  {summary.avgAge} Thn
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Keseimbangan pemain senior &amp; U-23
                </p>
              </div>

              <div className="bg-gradient-to-b from-[#1E2538] to-[#161B28] rounded-2xl border border-purple-400/20 p-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-400/80 via-blue-400/40 to-transparent pointer-events-none" />
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-400/10 rounded-full blur-2xl pointer-events-none" />
                <p className="text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  Total Skuad Terdaftar
                </p>
                <p className="text-3xl font-black text-white mt-1.5">
                  {summary.totalPlayers} Pemain
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {summary.localPlayers} Lokal &bull; {summary.foreignPlayers} Asing
                </p>
              </div>
            </div>

            {/* 3 KOLOM LEADERBOARD: TOP SCORER, TOP ASSIST, JAM TERBANG */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* TOP SCORER */}
              <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-5 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/75 via-orange-400/35 to-transparent pointer-events-none" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                      <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <h2 className="text-sm font-extrabold text-white">Top Scorer</h2>
                  </div>
                  <Link
                    href="/pemain"
                    className="text-xs font-bold text-amber-400/90 hover:text-amber-300 transition inline-flex items-center gap-0.5"
                  >
                    <span>Semua</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {topScorers.map((player, idx) => (
                    <Link
                      key={player.id}
                      href={`/pemain/${player.slug}`}
                      className="group flex items-center justify-between gap-3 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-amber-400/40 border border-white/[0.05] rounded-xl px-3.5 py-2.5 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 text-xs font-black text-center shrink-0 ${
                            idx === 0 ? 'text-amber-400' : 'text-textSecondary'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="w-9 h-9 rounded-full bg-[#1A1F2E] border border-white/10 group-hover:border-amber-400/40 overflow-hidden flex items-center justify-center shrink-0 transition">
                          <SafeAvatar photo={player.photo} name={player.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-white truncate group-hover:text-amber-300 transition">
                            {player.name}
                          </p>
                          <p className="text-[10px] text-textSecondary truncate">
                            {player.club_name}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-1 rounded-lg">
                        <span className="block text-sm font-black text-emerald-300 leading-none">
                          {player.goals}
                        </span>
                        <span className="text-[9px] font-bold text-emerald-400/80 uppercase">
                          Gol
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* TOP ASSIST */}
              <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-5 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400/75 via-blue-500/35 to-transparent pointer-events-none" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
                      <Zap className="w-3.5 h-3.5 text-cyan-400" />
                    </div>
                    <h2 className="text-sm font-extrabold text-white">Top Assist</h2>
                  </div>
                  <Link
                    href="/pemain"
                    className="text-xs font-bold text-cyan-400/90 hover:text-cyan-300 transition inline-flex items-center gap-0.5"
                  >
                    <span>Semua</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {topAssists.map((player, idx) => (
                    <Link
                      key={player.id}
                      href={`/pemain/${player.slug}`}
                      className="group flex items-center justify-between gap-3 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-cyan-400/40 border border-white/[0.05] rounded-xl px-3.5 py-2.5 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 text-xs font-black text-center shrink-0 ${
                            idx === 0 ? 'text-cyan-400' : 'text-textSecondary'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="w-9 h-9 rounded-full bg-[#1A1F2E] border border-white/10 group-hover:border-cyan-400/40 overflow-hidden flex items-center justify-center shrink-0 transition">
                          <SafeAvatar photo={player.photo} name={player.name} />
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

                      <div className="text-right shrink-0 bg-cyan-500/10 border border-cyan-400/25 px-2.5 py-1 rounded-lg">
                        <span className="block text-sm font-black text-cyan-300 leading-none">
                          {player.assists}
                        </span>
                        <span className="text-[9px] font-bold text-cyan-400/80 uppercase">
                          Assist
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* JAM TERBANG */}
              <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-5 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/75 via-teal-400/35 to-transparent pointer-events-none" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
                      <Shield className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <h2 className="text-sm font-extrabold text-white">Jam Terbang</h2>
                  </div>
                  <Link
                    href="/pemain"
                    className="text-xs font-bold text-emerald-400/90 hover:text-emerald-300 transition inline-flex items-center gap-0.5"
                  >
                    <span>Semua</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {topAppearances.map((player, idx) => (
                    <Link
                      key={player.id}
                      href={`/pemain/${player.slug}`}
                      className="group flex items-center justify-between gap-3 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-emerald-400/40 border border-white/[0.05] rounded-xl px-3.5 py-2.5 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 text-xs font-black text-center shrink-0 ${
                            idx === 0 ? 'text-emerald-400' : 'text-textSecondary'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="w-9 h-9 rounded-full bg-[#1A1F2E] border border-white/10 group-hover:border-emerald-400/40 overflow-hidden flex items-center justify-center shrink-0 transition">
                          <SafeAvatar photo={player.photo} name={player.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-white truncate group-hover:text-emerald-300 transition">
                            {player.name}
                          </p>
                          <p className="text-[10px] text-textSecondary truncate">
                            {player.club_name}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 bg-white/[0.05] border border-white/[0.08] px-2.5 py-1 rounded-lg">
                        <span className="block text-sm font-black text-white leading-none">
                          {player.appearances}
                        </span>
                        <span className="text-[9px] font-bold text-textSecondary uppercase">
                          Laga
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* ANALISIS DEMOGRAFI SKUAD & PRODUKTIVITAS KLUB */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* DISTRIBUSI POSISI & KOMPOSISI LOKAL VS ASING */}
              <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 space-y-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/70 via-cyan-400/50 to-transparent pointer-events-none" />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-400/30 flex items-center justify-center">
                      <Users className="w-3.5 h-3.5 text-cyan-400" />
                    </div>
                    <h2 className="text-sm font-extrabold text-white">
                      Distribusi Posisi &amp; Kewarganegaraan
                    </h2>
                  </div>
                  <span className="text-[11px] font-extrabold text-cyan-300 bg-[#0F1420] border border-cyan-400/20 px-2.5 py-1 rounded-lg">
                    {summary.totalPlayers} Pemain
                  </span>
                </div>

                {/* Komposisi Lokal vs Asing */}
                <div className="bg-[#0F1420]/90 rounded-2xl border border-white/[0.06] p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="text-emerald-400">
                      Pemain Lokal ({localPercent}%)
                    </span>
                    <span className="text-amber-400">
                      Pemain Asing ({foreignPercent}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#1A1F2E] rounded-full overflow-hidden flex p-0.5 border border-white/[0.05]">
                    <div
                      style={{ width: `${localPercent}%` }}
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-l-full"
                    />
                    <div
                      style={{ width: `${foreignPercent}%` }}
                      className="bg-gradient-to-r from-amber-400 to-yellow-500 h-full rounded-r-full"
                    />
                  </div>
                </div>

                {/* Bar Posisi */}
                <div className="space-y-3">
                  {positionBreakdown.map((pos) => (
                    <div key={pos.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">{pos.label}</span>
                        <span className="text-slate-300 font-semibold">
                          {pos.count} Pemain ({pos.percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#0F1420] rounded-full overflow-hidden border border-white/[0.04]">
                        <div
                          style={{ width: `${pos.percent}%` }}
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* KLUB PALING PRODUKTIF DI DATABASE */}
              <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-orange-500/75 via-amber-400/40 to-transparent pointer-events-none" />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-orange-500/15 border border-orange-400/30 flex items-center justify-center">
                      <Flame className="w-3.5 h-3.5 text-orange-400" />
                    </div>
                    <h2 className="text-sm font-extrabold text-white">
                      Klub Paling Produktif (Agregat Skuad)
                    </h2>
                  </div>
                  <Link
                    href="/klub"
                    className="text-xs font-bold text-orange-400/90 hover:text-orange-300 transition inline-flex items-center gap-0.5"
                  >
                    <span>Direktori Klub</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {topClubStats.map((club, idx) => (
                    <Link
                      key={club.club_name}
                      href={`/klub/${club.club_slug}`}
                      className="group flex items-center justify-between gap-3 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-orange-400/40 border border-white/[0.05] rounded-xl px-4 py-3 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 text-xs font-black ${
                            idx === 0 ? 'text-orange-400' : 'text-textSecondary'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-white truncate group-hover:text-orange-300 transition">
                            {club.club_name}
                          </p>
                          <p className="text-[10px] text-textSecondary">
                            {club.player_count} Pemain &bull; Rata-rata {club.avg_age} Thn
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-black text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-3 py-1 rounded-lg shrink-0">
                        {club.total_goals} Gol
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* BANNER AJAKAN BUKA SEJARAH LIGA 1 */}
            <div className="bg-gradient-to-r from-[#241F26] via-[#1C2132] to-[#161B28] rounded-3xl border border-amber-400/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden shadow-lg shadow-black/20">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-yellow-300/35 to-transparent pointer-events-none" />
              <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-amber-400/12 rounded-full blur-3xl pointer-events-none" />

              <div className="space-y-1.5 relative z-10">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 bg-amber-400/10 border border-amber-400/25 px-2.5 py-1 rounded-lg">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  Arsip Historis Sepak Bola Nasional
                </span>
                <h3 className="text-lg font-black text-white pt-0.5">
                  Jelajahi Linimasa &amp; Daftar Juara Liga 1 Indonesia
                </h3>
                <p className="text-xs text-slate-300/85 max-w-2xl">
                  Pelajari perjalanan dari era Perserikatan &amp; Galatama hingga era modern BRI Liga 1 beserta para peraih Sepatu Emas.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleTabSwitch('HISTORY')}
                className="relative z-10 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 text-xs font-extrabold px-5 py-3 rounded-xl transition-all shadow-lg shadow-amber-500/25 hover:-translate-y-0.5 shrink-0 cursor-pointer"
              >
                <History className="w-4 h-4" />
                <span>Buka Sejarah Liga 1</span>
              </button>
            </div>
          </div>
        ) : (
          /* ==================== TAB 2: SEJARAH LIGA 1 INDONESIA ==================== */
          <div className="space-y-6">
            {/* 4 KARTU REKOR BERSEJARAH LIGA 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-b from-[#231F26] to-[#161B28] rounded-2xl border border-amber-400/20 p-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-yellow-300/40 to-transparent pointer-events-none" />
                <p className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider">
                  Rekor Gol Semusim
                </p>
                <p className="text-2xl font-black bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent mt-1.5">
                  37 Gol
                </p>
                <p className="text-[11px] text-slate-300/80 mt-1">
                  Sylvano Comvalius (Bali United, 2017)
                </p>
              </div>

              <div className="bg-gradient-to-b from-[#1E2538] to-[#161B28] rounded-2xl border border-cyan-400/20 p-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/80 via-cyan-400/40 to-transparent pointer-events-none" />
                <p className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">
                  Juara Berturut-turut
                </p>
                <p className="text-2xl font-black text-white mt-1.5">2 Klub</p>
                <p className="text-[11px] text-slate-300/80 mt-1">
                  Bali United (2019, 2021/22) &amp; Persib (2023/24, 2024/25)
                </p>
              </div>

              <div className="bg-gradient-to-b from-[#1E2538] to-[#161B28] rounded-2xl border border-emerald-400/20 p-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-teal-300/40 to-transparent pointer-events-none" />
                <p className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">
                  Penerapan Teknologi VAR
                </p>
                <p className="text-2xl font-black text-white mt-1.5">Mei 2024</p>
                <p className="text-[11px] text-slate-300/80 mt-1">
                  Dimulai pada Championship Series 2023/2024
                </p>
              </div>

              <div className="bg-gradient-to-b from-[#1E2538] to-[#161B28] rounded-2xl border border-purple-400/20 p-5 relative overflow-hidden shadow-lg shadow-black/20">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-400/80 via-fuchsia-400/40 to-transparent pointer-events-none" />
                <p className="text-[10px] font-extrabold text-purple-400 uppercase tracking-wider">
                  Penyatuan Kompetisi
                </p>
                <p className="text-2xl font-black text-white mt-1.5">Tahun 1994</p>
                <p className="text-[11px] text-slate-300/80 mt-1">
                  Peleburan Perserikatan dan Galatama menjadi Ligina
                </p>
              </div>
            </div>

            {/* LINIMASA EVOLUSI KASTA TERTINGGI INDONESIA */}
            <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 space-y-5 relative overflow-hidden shadow-lg shadow-black/20">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/75 via-yellow-300/35 to-transparent pointer-events-none" />

              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                  <Landmark className="w-4 h-4 text-amber-400" />
                </div>
                <h2 className="text-base font-extrabold text-white">
                  Evolusi Kasta Tertinggi Sepak Bola Indonesia
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {LIGA_1_TIMELINE.map((era) => (
                  <div
                    key={era.period}
                    className="group bg-gradient-to-b from-[#141926] to-[#0F1420] rounded-2xl border border-white/[0.06] hover:border-amber-400/45 p-5 space-y-3 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-300 bg-gradient-to-r from-amber-500/15 to-yellow-500/10 border border-amber-400/30 px-2.5 py-1 rounded-lg">
                        <Calendar className="w-3 h-3 text-amber-400" />
                        {era.period}
                      </span>
                      <span className="text-[11px] font-semibold text-textSecondary">
                        {era.subtitle}
                      </span>
                    </div>

                    <h3 className="text-base font-black text-white group-hover:text-amber-300 transition">
                      {era.title}
                    </h3>

                    <p className="text-xs text-slate-300/85 leading-relaxed">
                      {era.description}
                    </p>

                    <div className="pt-2.5 border-t border-white/[0.06] flex items-center gap-1.5 text-[11px] font-bold text-amber-300/90">
                      <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Tonggak: {era.highlight}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DAFTAR JUARA & TOP SKOR ERA LIGA 1 */}
            <div className="bg-gradient-to-b from-[#1C2335] via-[#1A1F2E] to-[#141927] rounded-3xl border border-white/[0.08] overflow-hidden relative shadow-xl shadow-black/25">
              <div className="h-[2px] w-full bg-gradient-to-r from-amber-400/75 via-yellow-300/45 to-cyan-400/60 pointer-events-none" />

              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-white/[0.07] bg-[#0F1420]/70">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                    <Crown className="w-4 h-4 text-amber-400" />
                  </div>
                  <h2 className="text-sm sm:text-base font-extrabold text-white">
                    Daftar Juara &amp; Top Skor Era Liga 1 (2017 – 2025)
                  </h2>
                </div>

                <span className="text-[11px] font-semibold text-textSecondary">
                  Klik nama klub juara untuk membuka arsip sejarahnya
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-[10px] font-extrabold uppercase tracking-wider text-textSecondary bg-[#0F1420]/55">
                      <th className="py-3.5 pl-6 pr-3">MUSIM</th>
                      <th className="py-3.5 px-3">JUARA</th>
                      <th className="py-3.5 px-3">RUNNER-UP</th>
                      <th className="py-3.5 px-3">TOP SKOR (SEPATU EMAS)</th>
                      <th className="py-3.5 pl-3 pr-6">CATATAN MUSIM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-xs">
                    {LIGA_1_CHAMPIONS.map((item) => {
                      const isCanceled = item.champion === 'Dibatalkan';

                      return (
                        <tr
                          key={item.season}
                          className="group hover:bg-amber-500/[0.04] transition-colors"
                        >
                          <td className="py-3.5 pl-6 pr-3">
                            <span className="inline-block font-black text-cyan-300 bg-[#0F1420] border border-cyan-400/25 px-2.5 py-1 rounded-lg">
                              {item.season}
                            </span>
                          </td>

                          <td className="py-3.5 px-3">
                            {isCanceled ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300 bg-rose-500/10 border border-rose-400/25 px-2.5 py-1 rounded-lg">
                                {item.champion}
                              </span>
                            ) : (
                              <Link
                                href={`/klub/${item.championSlug}`}
                                className="inline-flex items-center gap-1.5 font-extrabold text-amber-300 hover:text-amber-200 group/champ transition"
                              >
                                <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                <span>{item.champion}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover/champ:opacity-100 transition" />
                              </Link>
                            )}
                          </td>

                          <td className="py-3.5 px-3 font-semibold text-slate-300">
                            {item.runnerUp}
                          </td>

                          <td className="py-3.5 px-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-white">
                                {item.topScorer}
                              </span>
                              <span className="text-[10px] font-black text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5 rounded-md">
                                {item.goals} Gol
                              </span>
                            </div>
                          </td>

                          <td className="py-3.5 pl-3 pr-6 text-slate-300/80 leading-relaxed">
                            {item.notes}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}