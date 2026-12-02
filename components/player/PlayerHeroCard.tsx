'use client';

import React from 'react';
import { Player } from '@/types';
import { UserPlus, ArrowUpRight } from 'lucide-react';

export const PlayerHeroCard: React.FC<{ player: Player }> = ({ player }) => {
  return (
    <div className="relative bg-gradient-to-r from-[#1E3A8A] via-[#2748B8] to-[#1A1F2E] rounded-2xl p-6 overflow-hidden border border-white/[0.08] shadow-2xl">
      <img
        src={player.clubLogo}
        alt="Watermark Klub"
        className="absolute -right-6 -bottom-10 w-72 h-72 opacity-10 pointer-events-none select-none grayscale invert"
      />

      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
        <div className="w-36 h-44 relative shrink-0 flex items-end justify-center">
          <img
            src={player.photo}
            alt={player.name}
            className="h-full object-cover rounded-xl filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.5)]"
          />
        </div>

        <div className="flex-1 w-full">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{player.name}</h2>
              <div className="flex items-center gap-2 mt-1 text-xs text-blue-200">
                <img src={player.clubLogo} alt={player.clubName} className="w-4 h-4 rounded-full" />
                <span className="font-semibold">{player.clubName}</span>
              </div>
            </div>

            <button className="flex items-center gap-1.5 bg-accentBlue hover:bg-accentBlueHover text-white px-4 py-1.5 rounded-xl text-xs font-bold transition shadow-md">
              <UserPlus className="w-3.5 h-3.5" />
              Ikuti
            </button>
          </div>

          <p className="text-xs text-blue-200/80 mt-2 font-medium">
            {player.age} tahun &bull; {player.nationalityFlag} {player.nationality} &bull; {player.position} &bull; #{player.shirtNumber}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-3 gap-x-6 mt-5 text-xs border-t border-white/10 pt-4">
            <div>
              <p className="text-[10px] text-blue-200/60 uppercase tracking-wider font-semibold">Tinggi</p>
              <p className="font-bold text-white mt-0.5">{player.height}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200/60 uppercase tracking-wider font-semibold">Kebangsaan</p>
              <p className="font-bold text-white mt-0.5">{player.nationality}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200/60 uppercase tracking-wider font-semibold">Berat</p>
              <p className="font-bold text-white mt-0.5">{player.weight}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200/60 uppercase tracking-wider font-semibold">Nilai Pasar</p>
              <p className="font-bold text-white mt-0.5">{player.marketValue}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200/60 uppercase tracking-wider font-semibold">No. Punggung</p>
              <p className="font-bold text-white mt-0.5">{player.shirtNumber}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200/60 uppercase tracking-wider font-semibold">Kontrak Berakhir</p>
              <p className="font-bold text-white mt-0.5">{player.contractEnd}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200/60 uppercase tracking-wider font-semibold">Kaki Dominan</p>
              <p className="font-bold text-white mt-0.5">{player.preferredFoot}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200/60 uppercase tracking-wider font-semibold">Bergabung</p>
              <p className="font-bold text-white mt-0.5">{player.joinedDate}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mt-6 pt-4 border-t border-white/10 text-center bg-black/20 -mx-6 -mb-6 p-4">
        <div>
          <p className="text-[11px] text-blue-200/70 font-medium">Pertandingan</p>
          <p className="text-xl font-extrabold text-white mt-0.5">{player.stats.matches}</p>
        </div>
        <div>
          <p className="text-[11px] text-blue-200/70 font-medium">Gol</p>
          <p className="text-xl font-extrabold text-white mt-0.5">{player.stats.goals}</p>
        </div>
        <div>
          <p className="text-[11px] text-blue-200/70 font-medium">Assist</p>
          <p className="text-xl font-extrabold text-white mt-0.5">{player.stats.assists}</p>
        </div>
        <div>
          <p className="text-[11px] text-blue-200/70 font-medium">Nilai Pasar</p>
          <div className="flex items-center justify-center gap-1.5 mt-0.5">
            <span className="text-xl font-extrabold text-white">{player.marketValue}</span>
            <span className="inline-flex items-center text-[10px] font-bold text-accentGreen bg-accentGreen/10 px-1.5 py-0.5 rounded">
              <ArrowUpRight className="w-3 h-3" /> {player.marketValueGrowth}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};