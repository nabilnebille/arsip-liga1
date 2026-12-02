'use client';

import { useState, useMemo } from 'react';
import { Player } from '@/types/players';
import PlayerCard from '@/components/PlayerCard';
import { FilterSelect } from '@/components/FilterSelect';
import { Search, X, RotateCcw } from 'lucide-react';

const CLUBS = [
  'Semua Klub',
  'Persib Bandung',
  'Garudayaksa FC',
  'PSIM Yogyakarta',
  'Dewa United',
  'Persija Jakarta',
  'Bali United',
  'Persebaya Surabaya',
  'PSS Sleman',
  'Borneo FC',
  'Bhayangkara FC',
  'Persik Kediri',
  'Java United',
  'Arema FC',
  'PSM Makassar',
  'Persita Tangerang',
  'Madura United',
  'Isen Mulang FC',
  'Persijap Jepara',
];

export default function PlayerCatalog({
  initialPlayers,
}: {
  initialPlayers: Player[];
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClub, setSelectedClub] = useState('Semua Klub');

  // Filter pencarian nama dan klub secara langsung di client-side
  const filteredPlayers = useMemo(() => {
    return initialPlayers.filter((player) => {
      const matchesClub =
        selectedClub === 'Semua Klub' || player.club_name === selectedClub;
      const matchesSearch = player.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesClub && matchesSearch;
    });
  }, [initialPlayers, searchQuery, selectedClub]);

  const hasActiveFilter =
    searchQuery.trim() !== '' || selectedClub !== 'Semua Klub';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedClub('Semua Klub');
  };

  return (
    <div className="space-y-6">
      {/* Search Bar & Dropdown Filter Seragam */}
      <div className="filter-bar-arsip flex flex-col md:flex-row gap-3.5 justify-between items-center relative z-30">
        {/* Input Pencarian Nama Pemain */}
        <div className="relative w-full md:flex-1 md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama pemain..."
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

        {/* Dropdown Filter Klub Kustom */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="w-full md:w-72">
            <FilterSelect
              value={selectedClub}
              onChange={setSelectedClub}
              options={CLUBS}
              placeholder="Semua Klub"
            />
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              title="Reset filter"
              className="h-11 px-3.5 rounded-xl bg-[#0F1420]/90 border border-white/[0.08] hover:border-cyan-400/45 text-slate-300 hover:text-cyan-300 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Counter Ringkasan Hasil */}
      <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-slate-400 px-1">
        <span>
          Menampilkan{' '}
          <strong className="text-cyan-400 font-extrabold">
            {filteredPlayers.length}
          </strong>{' '}
          pemain
        </span>

        {selectedClub !== 'Semua Klub' && (
          <span className="inline-flex items-center gap-1.5 bg-[#131929] border border-cyan-400/25 px-2.5 py-1 rounded-lg text-[11px]">
            <span className="text-slate-400">Klub:</span>
            <strong className="text-cyan-200 font-bold">{selectedClub}</strong>
          </span>
        )}
      </div>

      {/* Grid Kartu Pemain */}
      {filteredPlayers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredPlayers.map((player) => (
            <PlayerCard key={player.id || player.slug} player={player} />
          ))}
        </div>
      ) : (
        <div className="card-arsip text-center py-16 space-y-3">
          <p className="text-slate-300 text-sm font-semibold">
            Pemain tidak ditemukan.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tampilkan semua pemain</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}