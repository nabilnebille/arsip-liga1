'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Player } from '@/types/players';

export default function PlayerCard({ player }: { player: Player }) {
  // State untuk menangani foto pemain jika link gambar rusak
  const [imgSrc, setImgSrc] = useState(player.photo);

  return (
    <Link href={`/player/${player.slug}`} className="block group">
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#1D2436] via-[#1A1F2E] to-[#141926] p-4 shadow-lg shadow-black/25 transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-400/50 hover:shadow-xl hover:shadow-cyan-500/15">
        {/* Garis Aksentuasi Atas */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/75 via-cyan-400/65 to-transparent opacity-65 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Ambient Glow Halus saat Hover */}
        <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-cyan-400/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Container Foto Pemain */}
        <div className="relative h-52 w-full overflow-hidden rounded-xl border border-white/[0.06] bg-gradient-to-b from-[#141A29] to-[#0B0F19]">
          <Image
            src={imgSrc}
            alt={player.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
            onError={() =>
              setImgSrc(
                'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=400'
              )
            }
          />

          {/* Vignette Gradasi Bawah agar Foto Menyatu ke Kartu */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0F1420]/90 via-[#0F1420]/30 to-transparent pointer-events-none" />

          {/* Badge Nomor Punggung */}
          <span className="absolute top-2.5 right-2.5 rounded-lg border border-cyan-400/35 bg-[#0F1420]/90 px-2.5 py-1 text-xs font-black text-cyan-300 shadow-md shadow-black/40 backdrop-blur-md">
            #{player.number !== '-' ? player.number : 'N/A'}
          </span>

          {/* Pill Posisi di Pojok Kiri Bawah Foto */}
          <span className="absolute bottom-2.5 left-2.5 rounded-lg border border-blue-400/30 bg-gradient-to-r from-blue-600/80 to-cyan-500/80 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm backdrop-blur-md">
            {player.position}
          </span>
        </div>

        {/* Info Pemain */}
        <div className="relative z-10 mt-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-base leading-none shrink-0">
              {player.nationality_flag}
            </span>
            <h3 className="truncate text-base font-extrabold text-white transition-colors group-hover:text-cyan-300">
              {player.name}
            </h3>
          </div>

          <p className="truncate text-xs font-semibold text-slate-300/80">
            {player.club_name}
          </p>

          {/* Footer Kartu: Usia & Nilai Pasar */}
          <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3 text-xs">
            <span className="font-medium text-slate-400">
              Usia: <strong className="text-slate-200">{player.age} thn</strong>
            </span>
            <span className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 font-extrabold text-emerald-300">
              {player.market_value}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}