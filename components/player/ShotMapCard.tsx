'use client';

import React, { useState } from 'react';
import { ShotEvent } from '@/types';
import { Filter, Target } from 'lucide-react';

export const ShotMapCard: React.FC<{ shots: ShotEvent[] }> = ({ shots }) => {
  const [filter, setFilter] = useState<string>('all');
  const [selectedShot, setSelectedShot] = useState<ShotEvent | undefined>(
    shots[0]
  );

  const filteredShots =
    filter === 'all' ? shots : shots.filter((s) => s.type === filter);

  const goalCount = shots.filter((s) => s.type === 'goal').length;
  const savedCount = shots.filter((s) => s.type === 'saved').length;

  return (
    <div className="bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] rounded-3xl p-5 sm:p-6 border border-white/[0.08] flex flex-col justify-between relative overflow-hidden shadow-xl shadow-black/25">
      {/* Garis Aksentuasi Atas */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/80 via-blue-500/45 to-transparent pointer-events-none"
      />

      {/* Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute -right-12 -top-12 w-44 h-44 bg-cyan-500/12 rounded-full blur-3xl pointer-events-none"
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4 text-xs relative z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-black text-white tracking-tight">
            <Target className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Peta Tembakan (Shot Map)</span>
          </span>
          <span className="text-[10px] bg-[#0F1420]/90 text-cyan-300 border border-cyan-400/30 px-2.5 py-0.5 rounded-lg font-extrabold tracking-wide">
            2025/2026
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-[#0F1420]/80 border border-white/[0.06] px-2.5 py-1 rounded-lg shrink-0">
          <Filter className="w-3 h-3 text-cyan-400" />
          <span>{filteredShots.length} Tembakan</span>
        </div>
      </div>

      {/* Konten Utama: Lapangan & Detail Tembakan */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center relative z-10">
        {/* Visualisasi Lapangan */}
        <div className="md:col-span-7 relative bg-gradient-to-br from-[#0B1629] via-[#0D1A30] to-[#08101E] rounded-2xl h-56 border border-cyan-400/20 p-2 overflow-hidden flex items-center justify-center shadow-inner">
          {/* Pendar Cahaya Kotak Penalti */}
          <div
            aria-hidden="true"
            className="absolute right-0 inset-y-6 w-24 bg-cyan-400/10 blur-2xl pointer-events-none"
          />

          {/* Garis Lapangan */}
          <div className="absolute inset-2.5 border border-cyan-400/20 rounded-lg pointer-events-none" />
          <div className="absolute top-2.5 bottom-2.5 left-1/2 w-[1px] bg-cyan-400/20 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 border border-cyan-400/20 rounded-full pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-cyan-400/35 rounded-full pointer-events-none" />
          {/* Kotak Penalti & Area Gawang Kanan */}
          <div className="absolute right-2.5 top-1/4 bottom-1/4 w-14 border border-cyan-400/25 bg-cyan-500/[0.03] pointer-events-none" />
          <div className="absolute right-2.5 top-[37%] bottom-[37%] w-5 border border-cyan-400/30 pointer-events-none" />

          {/* Titik Tembakan */}
          {filteredShots.map((shot) => {
            const isSelected = selectedShot?.id === shot.id;

            const dotStyle =
              shot.type === 'goal'
                ? 'bg-emerald-400 ring-4 ring-emerald-400/35 shadow-[0_0_12px_rgba(52,211,153,0.85)]'
                : shot.type === 'saved'
                ? 'bg-cyan-400 ring-2 ring-cyan-300/40 shadow-[0_0_10px_rgba(34,211,238,0.65)]'
                : 'bg-amber-300 ring-2 ring-amber-200/35 shadow-[0_0_8px_rgba(252,211,77,0.5)]';

            return (
              <button
                key={shot.id}
                type="button"
                onClick={() => setSelectedShot(shot)}
                aria-label={`Tembakan ${shot.shotType} (${shot.type})`}
                style={{ left: `${shot.x}%`, top: `${shot.y}%` }}
                className={`absolute w-3.5 h-3.5 rounded-full -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform cursor-pointer ${dotStyle} ${
                  isSelected
                    ? 'scale-150 z-20 outline outline-2 outline-offset-2 outline-white'
                    : 'hover:scale-150 z-10 opacity-90 hover:opacity-100'
                }`}
              />
            );
          })}
        </div>

        {/* Panel Detail Tembakan Terpilih */}
        <div className="md:col-span-5 text-xs space-y-2.5 bg-gradient-to-b from-[#131929] to-[#0B0F19] p-4 rounded-2xl border border-white/[0.07] shadow-inner">
          {selectedShot ? (
            <>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                <span className="text-slate-400 font-medium">Tipe Tembakan</span>
                <span className="font-extrabold text-white text-right">
                  {selectedShot.shotType}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                <span className="text-slate-400 font-medium">Situasi</span>
                <span className="font-extrabold text-white text-right">
                  {selectedShot.situation}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                <span className="text-slate-400 font-medium">Hasil</span>
                <span
                  className={`font-extrabold px-2 py-0.5 rounded-md border text-[11px] ${
                    selectedShot.type === 'goal'
                      ? 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30'
                      : selectedShot.type === 'saved'
                      ? 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30'
                      : 'text-amber-300 bg-amber-500/15 border-amber-400/30'
                  }`}
                >
                  {selectedShot.type === 'goal'
                    ? 'Gol'
                    : selectedShot.type === 'saved'
                    ? 'Tepis / Blok'
                    : 'On Target'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-slate-400 font-medium">Nilai xG</span>
                <span className="font-mono font-black text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-0.5 rounded-md">
                  {selectedShot.xg}
                </span>
              </div>
            </>
          ) : (
            <p className="text-center text-slate-400 py-6">
              Belum ada data tembakan tersedia.
            </p>
          )}
        </div>
      </div>

      {/* Filter Footer */}
      <div className="flex flex-wrap items-center gap-2 mt-4 pt-3.5 border-t border-white/[0.07] relative z-10">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all duration-300 cursor-pointer ${
            filter === 'all'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-cyan-500/20'
              : 'bg-[#0F1420]/90 border border-white/[0.06] text-slate-400 hover:text-white hover:border-cyan-400/35'
          }`}
        >
          Semua Tembakan ({shots.length})
        </button>

        <button
          type="button"
          onClick={() => setFilter('goal')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all duration-300 cursor-pointer ${
            filter === 'goal'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/25'
              : 'bg-[#0F1420]/90 border border-white/[0.06] text-slate-400 hover:text-emerald-300 hover:border-emerald-400/35'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Gol ({goalCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter('saved')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all duration-300 cursor-pointer ${
            filter === 'saved'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 shadow-md shadow-cyan-500/25'
              : 'bg-[#0F1420]/90 border border-white/[0.06] text-slate-400 hover:text-cyan-300 hover:border-cyan-400/35'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          <span>Ditepis ({savedCount})</span>
        </button>
      </div>
    </div>
  );
};

export default ShotMapCard;