'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Shield,
  User,
  ArrowRight,
  Loader2,
  Globe,
  DollarSign,
  Crown,
  Trophy,
  Calendar,
  X,
  RotateCcw,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { FilterSelect, FilterOption } from '@/components/FilterSelect';

interface Player {
  id: string;
  slug: string;
  name: string;
  club_name: string;
  position: string;
  age: number;
  nationality: string;
  nationality_flag?: string;
  market_value?: string;
  photo?: string;
  number?: string;
  is_underrated?: boolean;
}

interface LegendPlayer {
  id: string;
  slug?: string;
  name: string;
  position: string;
  nationality: string;
  nationality_flag?: string;
  era: string;
  iconic_clubs?: string[];
  career_appearances?: number;
  career_goals?: number;
  achievements?: string;
  legacy_quote?: string;
  biography?: string;
  photo?: string;
  photo_url?: string;
  number?: string;
}

const POSITION_OPTIONS: FilterOption[] = [
  { label: 'Semua Posisi', value: 'ALL' },
  { label: 'Kiper', value: 'Kiper' },
  { label: 'Bek', value: 'Bek' },
  { label: 'Gelandang', value: 'Gelandang' },
  { label: 'Sayap', value: 'Sayap' },
  { label: 'Penyerang', value: 'Penyerang' },
];

function PlayerAvatar({ photo, name }: { photo?: string; name: string }) {
  const [hasError, setHasError] = useState(false);

  if (photo && !hasError) {
    return (
      <img
        src={photo}
        alt={name}
        className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-300"
        onError={() => setHasError(true)}
      />
    );
  }

  return <User className="w-7 h-7 text-textSecondary" />;
}

export default function PlayersPage() {
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'LEGEND'>('ACTIVE');
  const [isSwitching, setIsSwitching] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'LEFT' | 'RIGHT'>('RIGHT');

  const [players, setPlayers] = useState<Player[]>([]);
  const [legends, setLegends] = useState<LegendPlayer[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClub, setSelectedClub] = useState<string>('ALL');
  const [selectedPosition, setSelectedPosition] = useState<string>('ALL');

  // Membaca parameter ?tab=legend jika pengguna kembali dari halaman detail legenda
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'legend') {
        setActiveTab('LEGEND');
      }
    }
  }, []);

  useEffect(() => {
    async function fetchAllPlayers() {
      setLoading(true);
      try {
        const [playersRes, legendsRes] = await Promise.all([
          supabase.from('players').select('*').order('name', { ascending: true }),
          supabase.from('legend_players').select('*').order('name', { ascending: true }),
        ]);

        if (playersRes.error) {
          console.error('Error fetching players:', playersRes.error);
        } else if (playersRes.data) {
          setPlayers(playersRes.data);
        }

        if (legendsRes.error) {
          console.error('Error fetching legend_players:', legendsRes.error);
        } else if (legendsRes.data) {
          setLegends(legendsRes.data);
        }
      } catch (err) {
        console.error('Unexpected error:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchAllPlayers();
  }, []);

  // Transisi halus saat berpindah antara Pemain Aktif dan Pemain Legend
  const handleSwitchTab = (tab: 'ACTIVE' | 'LEGEND') => {
    if (tab === activeTab || isSwitching) return;

    setSlideDirection(tab === 'LEGEND' ? 'RIGHT' : 'LEFT');
    setIsSwitching(true);

    setTimeout(() => {
      setActiveTab(tab);
      setSelectedClub('ALL');
      setSelectedPosition('ALL');
      setSearchQuery('');

      requestAnimationFrame(() => {
        setIsSwitching(false);
      });
    }, 180);
  };

  const filteredPlayers = players.filter((player) => {
    const matchesSearch =
      player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (player.club_name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClub = selectedClub === 'ALL' || player.club_name === selectedClub;
    const matchesPos =
      selectedPosition === 'ALL' || (player.position || '').includes(selectedPosition);

    return matchesSearch && matchesClub && matchesPos;
  });

  const filteredLegends = legends.filter((legend) => {
    const clubs = Array.isArray(legend.iconic_clubs) ? legend.iconic_clubs : [];
    const matchesSearch =
      legend.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      clubs.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesClub = selectedClub === 'ALL' || clubs.includes(selectedClub);
    const matchesPos =
      selectedPosition === 'ALL' || (legend.position || '').includes(selectedPosition);

    return matchesSearch && matchesClub && matchesPos;
  });

  const uniqueClubs = useMemo(
    () =>
      activeTab === 'ACTIVE'
        ? Array.from(new Set(players.map((p) => p.club_name))).filter(Boolean)
        : Array.from(
            new Set(
              legends.flatMap((l) => (Array.isArray(l.iconic_clubs) ? l.iconic_clubs : []))
            )
          ).filter(Boolean),
    [activeTab, players, legends]
  );

  const clubOptions: FilterOption[] = useMemo(
    () => [
      {
        label:
          activeTab === 'ACTIVE'
            ? `Semua Klub (${uniqueClubs.length})`
            : `Semua Klub Ikonik (${uniqueClubs.length})`,
        value: 'ALL',
      },
      ...uniqueClubs.map((club) => ({
        label: club,
        value: club,
      })),
    ],
    [activeTab, uniqueClubs]
  );

  const hasActiveFilter =
    searchQuery.trim() !== '' || selectedClub !== 'ALL' || selectedPosition !== 'ALL';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedClub('ALL');
    setSelectedPosition('ALL');
  };

  const displayedCount =
    activeTab === 'ACTIVE' ? filteredPlayers.length : filteredLegends.length;

  return (
    <div className="space-y-6 pb-12">
      {/* ==================== HEADER PAGE ==================== */}
      <div
        className={`flex flex-col lg:flex-row lg:items-center justify-between gap-5 p-6 md:p-7 rounded-3xl border transition-all duration-500 relative overflow-hidden shadow-xl shadow-black/25 ${
          activeTab === 'ACTIVE'
            ? 'bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] border-white/[0.08]'
            : 'bg-gradient-to-br from-[#251F24] via-[#1A1F2E] to-[#131724] border-amber-400/25'
        }`}
      >
        {/* Garis Aksentuasi Atas yang Ikut Berubah Warna */}
        <div
          className={`absolute inset-x-0 top-0 h-[2px] transition-all duration-500 pointer-events-none ${
            activeTab === 'ACTIVE'
              ? 'bg-gradient-to-r from-transparent via-cyan-400/75 to-transparent'
              : 'bg-gradient-to-r from-transparent via-amber-400/80 to-transparent'
          }`}
        />

        {/* Ambient Glow */}
        <div
          className={`absolute -right-12 -top-12 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            activeTab === 'ACTIVE' ? 'bg-blue-500/15' : 'bg-amber-400/15'
          }`}
        />
        <div
          className={`absolute left-1/3 -bottom-16 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            activeTab === 'ACTIVE' ? 'bg-cyan-400/10' : 'bg-orange-500/10'
          }`}
        />

        <div
          className={`relative z-10 transition-opacity duration-200 ${
            isSwitching ? 'opacity-40' : 'opacity-100'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full border transition-colors duration-300 ${
              activeTab === 'ACTIVE'
                ? 'text-cyan-300 bg-[#0F1420]/90 border-cyan-400/30 shadow-sm shadow-cyan-500/10'
                : 'text-amber-300 bg-[#0F1420]/90 border-amber-400/30 shadow-sm shadow-amber-500/10'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                activeTab === 'ACTIVE' ? 'bg-cyan-400' : 'bg-amber-400'
              }`}
            />
            BRI Liga 1 Database
          </span>

          <h1
            className={`text-2xl sm:text-3xl font-black tracking-tight mt-2.5 bg-clip-text text-transparent ${
              activeTab === 'ACTIVE'
                ? 'bg-gradient-to-r from-white via-blue-100 to-cyan-200'
                : 'bg-gradient-to-r from-white via-amber-100 to-amber-300'
            }`}
          >
            {activeTab === 'ACTIVE'
              ? 'Database Profil Pemain'
              : 'Hall of Fame & Pemain Legend'}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300/85 mt-1 max-w-xl leading-relaxed">
            {activeTab === 'ACTIVE'
              ? 'Jelajahi daftar lengkap skuad, statistik, dan riwayat karir pemain aktif Liga 1.'
              : 'Arsip khusus para pemain legendaris yang mengukir sejarah di kompetisi sepak bola Indonesia.'}
          </p>
        </div>

        {/* TAB SWITCHER (SLIDING PILL) & STATISTIK RINGKAS */}
        <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
          <div className="relative grid grid-cols-2 items-center bg-[#0F1420]/95 p-1.5 rounded-2xl border border-white/[0.08] shadow-inner">
            {/* Indikator Pill Meluncur */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] rounded-xl transition-all duration-300 ease-out ${
                activeTab === 'ACTIVE'
                  ? 'translate-x-0 bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/30'
                  : 'translate-x-full bg-gradient-to-r from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/30'
              }`}
            />

            <button
              type="button"
              onClick={() => handleSwitchTab('ACTIVE')}
              className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors duration-300 cursor-pointer whitespace-nowrap ${
                activeTab === 'ACTIVE'
                  ? 'text-white'
                  : 'text-textSecondary hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>Pemain Aktif ({players.length})</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchTab('LEGEND')}
              className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors duration-300 cursor-pointer whitespace-nowrap ${
                activeTab === 'LEGEND'
                  ? 'text-slate-950'
                  : 'text-textSecondary hover:text-white'
              }`}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>Pemain Legend ({legends.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-4 bg-gradient-to-b from-[#151C2E] to-[#0F1420] px-4 py-2.5 rounded-2xl border border-white/[0.08] shadow-md">
            <div className="text-center">
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                {activeTab === 'ACTIVE' ? 'Total Pemain' : 'Total Legend'}
              </p>
              <p className="text-lg font-black text-white transition-all duration-300">
                {activeTab === 'ACTIVE' ? players.length : legends.length}
              </p>
            </div>
            <div className="h-7 w-[1px] bg-white/10" />
            <div className="text-center">
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                Klub Terdata
              </p>
              <p
                className={`text-lg font-black transition-colors duration-300 ${
                  activeTab === 'ACTIVE'
                    ? 'bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent'
                    : 'bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent'
                }`}
              >
                {uniqueClubs.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== SEARCH & FILTER BAR ==================== */}
      <div className="filter-bar-arsip relative z-30 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          {/* Kolom Pencarian */}
          <div className="relative">
            <Search
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                activeTab === 'ACTIVE' ? 'text-cyan-400/80' : 'text-amber-400/80'
              }`}
            />
            <input
              type="text"
              placeholder={
                activeTab === 'ACTIVE'
                  ? 'Cari nama pemain atau klub...'
                  : 'Cari nama legenda atau klub ikonik...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`filter-search-arsip pr-9 ${
                activeTab === 'LEGEND'
                  ? 'hover:border-amber-400/35 focus:border-amber-400/60 focus:ring-amber-400/15'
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

          {/* Dropdown Klub Kustom */}
          <FilterSelect
            value={selectedClub}
            onChange={setSelectedClub}
            options={clubOptions}
            placeholder={
              activeTab === 'ACTIVE'
                ? `Semua Klub (${uniqueClubs.length})`
                : `Semua Klub Ikonik (${uniqueClubs.length})`
            }
          />

          {/* Dropdown Posisi Kustom */}
          <FilterSelect
            value={selectedPosition}
            onChange={setSelectedPosition}
            options={POSITION_OPTIONS}
            placeholder="Semua Posisi"
          />
        </div>

        {/* Bar Ringkasan Hasil & Tombol Reset saat Filter Aktif */}
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/[0.06] text-xs">
            <span className="text-slate-400">
              Menampilkan{' '}
              <strong
                className={`font-extrabold ${
                  activeTab === 'ACTIVE' ? 'text-cyan-300' : 'text-amber-300'
                }`}
              >
                {displayedCount}
              </strong>{' '}
              {activeTab === 'ACTIVE' ? 'pemain sesuai filter' : 'legenda sesuai filter'}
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

      {/* ==================== KONTEN GRID DENGAN TRANSISI HALUS ==================== */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 text-textSecondary gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="text-xs font-semibold">Memuat database pemain...</p>
        </div>
      ) : (
        <div
          className={`relative z-10 transition-all duration-300 ease-out transform-gpu ${
            isSwitching
              ? `opacity-0 ${
                  slideDirection === 'RIGHT' ? '-translate-x-3' : 'translate-x-3'
                }`
              : 'opacity-100 translate-x-0'
          }`}
        >
          {activeTab === 'ACTIVE' ? (
            filteredPlayers.length === 0 ? (
              <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-2xl p-12 text-center text-textSecondary space-y-2">
                <User className="w-10 h-10 mx-auto text-white/20 mb-2" />
                <p className="text-sm font-bold text-white">Pemain Tidak Ditemukan</p>
                <p className="text-xs">
                  Coba sesuaikan kata kunci pencarian atau reset filter Anda.
                </p>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Tampilkan semua pemain</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredPlayers.map((player) => {
                  const playerSlug = player.slug || player.id;

                  return (
                    <div
                      key={player.id}
                      className="group bg-gradient-to-b from-[#1D2436] to-[#161B28] rounded-2xl border border-white/[0.07] hover:border-cyan-400/50 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-1 flex flex-col justify-between overflow-hidden relative"
                    >
                      {/* Garis Aksen Atas */}
                      <div className="h-[2px] w-full bg-gradient-to-r from-blue-500/70 via-cyan-400/60 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

                      <div className="p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1.5 bg-[#0F1420]/90 border border-blue-400/25 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm group-hover:border-cyan-400/50 transition">
                            <Shield className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                            <span className="truncate max-w-[125px]">{player.club_name}</span>
                          </div>

                          <span className="text-[10px] font-extrabold text-cyan-300 bg-gradient-to-r from-blue-500/15 to-cyan-500/15 px-2.5 py-1 rounded-lg border border-cyan-400/25 shrink-0">
                            {player.position}
                          </span>
                        </div>

                        <div className="flex items-center gap-3.5 pt-1">
                          <div className="w-14 h-14 bg-gradient-to-b from-[#141A29] to-[#0B0F19] rounded-xl border border-white/10 group-hover:border-cyan-400/50 overflow-hidden flex items-center justify-center shrink-0 shadow-md transition">
                            <PlayerAvatar photo={player.photo} name={player.name} />
                          </div>

                          <div className="overflow-hidden space-y-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-extrabold text-white truncate group-hover:text-cyan-300 transition">
                                {player.name}
                              </h3>
                              {player.number && (
                                <span className="text-[10px] font-black text-cyan-300 bg-cyan-500/10 border border-cyan-400/25 px-1.5 py-0.5 rounded-md shrink-0">
                                  #{player.number}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 text-[11px] text-slate-300/80">
                              <span>{player.nationality_flag || '🇮🇩'}</span>
                              <span className="truncate">{player.nationality}</span>
                              {player.age ? <span>• {player.age} Thn</span> : null}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                          <div className="bg-[#0F1420]/85 p-2.5 rounded-xl border border-white/[0.04]">
                            <p className="text-[9px] font-bold text-textSecondary uppercase flex items-center gap-1">
                              <DollarSign className="w-2.5 h-2.5 text-emerald-400" /> Nilai Pasar
                            </p>
                            <p className="font-extrabold text-emerald-400 mt-0.5 truncate">
                              {player.market_value || '-'}
                            </p>
                          </div>

                          <div className="bg-[#0F1420]/85 p-2.5 rounded-xl border border-white/[0.04]">
                            <p className="text-[9px] font-bold text-textSecondary uppercase flex items-center gap-1">
                              <Globe className="w-2.5 h-2.5 text-blue-400" /> Status
                            </p>
                            <p className="font-bold text-white mt-0.5 truncate">
                              {player.is_underrated ? '⭐ Underrated' : 'Aktif'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <Link
                        href={`/pemain/${playerSlug}`}
                        className="bg-[#0F1420]/95 hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500 border-t border-white/[0.07] p-3 text-center text-xs font-extrabold text-white transition-all duration-200 flex items-center justify-center gap-1.5 group/btn"
                      >
                        <span>Lihat Profil Pemain</span>
                        <ArrowRight className="w-3.5 h-3.5 text-cyan-400 group-hover/btn:text-white group-hover/btn:translate-x-1 transition-all" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            )
          ) : filteredLegends.length === 0 ? (
            <div className="bg-gradient-to-b from-[#221F26] to-[#171C2A] border border-amber-400/15 rounded-2xl p-12 text-center text-textSecondary">
              <Crown className="w-10 h-10 mx-auto text-amber-400/35 mb-2" />
              <p className="text-sm font-bold text-white">Belum Ada Data Pemain Legend</p>
              <p className="text-xs mt-1">
                Silakan tambahkan data legenda pada tabel{' '}
                <code className="text-amber-400">legend_players</code> di Supabase.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredLegends.map((legend) => {
                const legendSlug = legend.slug || legend.id;
                const primaryClub =
                  Array.isArray(legend.iconic_clubs) && legend.iconic_clubs.length > 0
                    ? legend.iconic_clubs[0]
                    : 'Legenda Liga 1';
                const legendPhoto = legend.photo || legend.photo_url;

                return (
                  <div
                    key={legend.id}
                    className="group bg-gradient-to-b from-[#231F26] via-[#1B1F2E] to-[#151924] rounded-2xl border border-amber-400/15 hover:border-amber-400/55 transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 flex flex-col justify-between overflow-hidden relative"
                  >
                    {/* Garis Aksen Atas Emas */}
                    <div className="h-[2px] w-full bg-gradient-to-r from-amber-400/80 via-yellow-300/50 to-transparent opacity-65 group-hover:opacity-100 transition-opacity" />

                    <div className="p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1.5 bg-[#0F1420]/90 border border-amber-400/30 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm group-hover:border-amber-400 transition">
                          <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate max-w-[125px]">{primaryClub}</span>
                        </div>

                        <span className="text-[10px] font-extrabold text-amber-300 bg-gradient-to-r from-amber-500/15 to-yellow-500/10 px-2.5 py-1 rounded-lg border border-amber-400/25 shrink-0">
                          {legend.position}
                        </span>
                      </div>

                      <div className="flex items-center gap-3.5 pt-1">
                        <div className="w-14 h-14 bg-gradient-to-b from-[#17151C] to-[#0B0F19] rounded-xl border border-amber-400/25 group-hover:border-amber-400/65 overflow-hidden flex items-center justify-center shrink-0 shadow-md transition">
                          <PlayerAvatar photo={legendPhoto} name={legend.name} />
                        </div>

                        <div className="overflow-hidden space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-extrabold text-white truncate group-hover:text-amber-300 transition">
                              {legend.name}
                            </h3>
                            {legend.number && (
                              <span className="text-[10px] font-black text-amber-300 bg-amber-400/10 border border-amber-400/25 px-1.5 py-0.5 rounded-md shrink-0">
                                #{legend.number}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px] text-slate-300/80">
                            <span>{legend.nationality_flag || '🇮🇩'}</span>
                            <span className="truncate">{legend.nationality || 'Indonesia'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                        <div className="bg-[#0F1420]/85 p-2.5 rounded-xl border border-white/[0.04]">
                          <p className="text-[9px] font-bold text-textSecondary uppercase flex items-center gap-1">
                            <Calendar className="w-2.5 h-2.5 text-amber-400" /> Era Aktif
                          </p>
                          <p className="font-extrabold text-amber-300 mt-0.5 truncate">
                            {legend.era || '-'}
                          </p>
                        </div>

                        <div className="bg-[#0F1420]/85 p-2.5 rounded-xl border border-white/[0.04]">
                          <p className="text-[9px] font-bold text-textSecondary uppercase flex items-center gap-1">
                            <Trophy className="w-2.5 h-2.5 text-cyan-400" /> Gol Karier
                          </p>
                          <p className="font-bold text-white mt-0.5 truncate">
                            {legend.career_goals ? `${legend.career_goals} Gol` : '👑 Legenda'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/pemain/legend/${encodeURIComponent(legendSlug)}`}
                      className="bg-[#0F1420]/95 hover:bg-gradient-to-r hover:from-amber-400 hover:to-yellow-500 hover:text-slate-950 border-t border-white/[0.07] p-3 text-center text-xs font-extrabold text-white transition-all duration-200 flex items-center justify-center gap-1.5 group/btn"
                    >
                      <span>Lihat Profil Legenda</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400 group-hover/btn:text-slate-950 group-hover/btn:translate-x-1 transition-all" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}