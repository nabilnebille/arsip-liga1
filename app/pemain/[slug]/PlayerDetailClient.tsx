'use client';

import React, { useEffect, useState, use, Suspense } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Loader2,
  Shield,
  User,
  Ruler,
  Footprints,
  Hash,
  History,
  Award,
  DollarSign,
  Calendar,
  Globe,
  Sparkles,
  Trophy,
  Target,
  Zap,
  ArrowRightLeft,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface PlayerDetail {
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
  matches?: number;
  goals?: number;
  assists?: number;
  number?: string;
  preferred_foot?: string;
  height?: string;
  club_history?: string[] | string;
  is_underrated?: boolean;
  underrated_reason?: string;
}

const FALLBACK_PLAYERS: Record<string, PlayerDetail> = {
  'marc-klok': {
    id: 'marc-klok',
    slug: 'marc-klok',
    name: 'Marc Klok',
    club_name: 'Persib Bandung',
    position: 'Gelandang Bertahan',
    age: 30,
    nationality: 'Indonesia',
    nationality_flag: '🇮🇩',
    market_value: 'Rp 7.82 Miliar',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
    matches: 26,
    goals: 4,
    assists: 8,
    number: '23',
    preferred_foot: 'Kanan',
    height: '177 cm',
    club_history: [
      'Persib Bandung (2021 - Sekarang)',
      'Persija Jakarta (2020 - 2021)',
      'PSM Makassar (2017 - 2019)',
    ],
  },
  'david-da-silva': {
    id: 'david-da-silva',
    slug: 'david-da-silva',
    name: 'David da Silva',
    club_name: 'Persib Bandung',
    position: 'Penyerang Tengah',
    age: 34,
    nationality: 'Brasil',
    nationality_flag: '🇧🇷',
    market_value: 'Rp 4.35 Miliar',
    photo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=400',
    matches: 24,
    goals: 19,
    assists: 6,
    number: '19',
    preferred_foot: 'Kanan',
    height: '185 cm',
    club_history: [
      'Persib Bandung (2021 - Sekarang)',
      'Terengganu FC (2020 - 2021)',
    ],
  },
};

function PlayerDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [player, setPlayer] = useState<PlayerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    async function fetchPlayerDetail() {
      setLoading(true);
      setImgError(false);
      try {
        const { data, error } = await supabase
          .from('players')
          .select('*')
          .or(`slug.eq.${slug},id.eq.${slug}`)
          .maybeSingle();

        if (error || !data) {
          console.warn(
            'Gagal ambil data pemain Supabase, menggunakan fallback:',
            error?.message
          );
          setPlayer(
            FALLBACK_PLAYERS[slug] || {
              id: slug,
              slug: slug,
              name: slug.replace(/-/g, ' ').toUpperCase(),
              club_name: 'Klub Liga 1',
              position: 'Pemain',
              age: 25,
              nationality: 'Indonesia',
              nationality_flag: '🇮🇩',
              market_value: 'Rp 2.50 Miliar',
              photo: '',
              matches: 0,
              goals: 0,
              assists: 0,
              number: '10',
              preferred_foot: 'Kanan',
              height: '175 cm',
              club_history: ['Klub Liga 1 (2024 - Sekarang)'],
            }
          );
        } else {
          setPlayer(data);
        }
      } catch (err) {
        console.error('Error fetching player detail:', err);
        setPlayer(FALLBACK_PLAYERS[slug] || null);
      } finally {
        setLoading(false);
      }
    }

    fetchPlayerDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-3xl flex flex-col items-center justify-center h-96 text-textSecondary gap-3 shadow-lg shadow-black/20">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
        <p className="text-xs font-semibold text-slate-300">
          Memuat profil pemain...
        </p>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-3xl text-center py-12 text-white space-y-2">
        <p className="text-lg font-bold">Pemain tidak ditemukan</p>
        <Link
          href="/pemain"
          className="text-cyan-400 text-xs mt-2 inline-block hover:underline font-semibold"
        >
          &larr; Kembali ke daftar pemain
        </Link>
      </div>
    );
  }

  // Normalisasi data riwayat klub & HANYA AMBIL MAKSIMAL 2 KLUB (Saat ini + 1 Sebelumnya)
  const fullHistory: string[] = Array.isArray(player.club_history)
    ? player.club_history
    : typeof player.club_history === 'string'
    ? (player.club_history as string).split(',').map((item) => item.trim())
    : [];

  const limitedHistory = fullHistory.slice(0, 2);

  return (
    <div className="space-y-6 pb-12">
      {/* TOMBOL KEMBALI */}
      <Link
        href="/pemain"
        className="inline-flex items-center text-xs font-bold text-slate-300 hover:text-cyan-300 transition gap-2 bg-[#1A1F2E]/80 hover:bg-[#1E263B] border border-white/[0.07] hover:border-cyan-400/35 px-3.5 py-2 rounded-xl w-fit"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
        <span>Kembali ke Database Pemain</span>
      </Link>

      {/* ==================== HERO CARD PEMAIN ==================== */}
      <div className="bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] rounded-3xl border border-white/[0.08] p-6 sm:p-8 relative overflow-hidden shadow-xl shadow-black/25">
        {/* Garis Aksentuasi Atas */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/75 via-emerald-400/50 to-transparent pointer-events-none" />

        {/* Ambient Glow Effects */}
        <div className="absolute -right-16 -top-16 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left w-full md:w-auto">
            {/* Foto Pemain dengan Badge Nomor Punggung Rapi */}
            <div className="relative shrink-0 w-32 h-32 sm:w-36 sm:h-36 bg-gradient-to-b from-[#141A29] to-[#0B0F19] rounded-2xl border border-cyan-400/25 overflow-hidden shadow-2xl flex items-center justify-center">
              {player.photo && !imgError ? (
                <img
                  src={player.photo}
                  alt={player.name}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 text-slate-400">
                  <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-cyan-400/20 flex items-center justify-center">
                    <User className="w-8 h-8 text-cyan-300/75" />
                  </div>
                </div>
              )}

              {player.number && (
                <div className="absolute top-2.5 right-2.5 bg-[#0B0F19]/85 backdrop-blur-md border border-cyan-400/35 text-white font-black text-xs px-2.5 py-1 rounded-lg shadow-lg flex items-center gap-1 z-10">
                  <span className="text-cyan-400 text-[10px] font-extrabold">NO.</span>
                  <span>{player.number}</span>
                </div>
              )}
            </div>

            {/* Biodata Singkat */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="text-xs font-extrabold text-cyan-300 bg-[#0F1420]/90 border border-cyan-400/30 px-3 py-1 rounded-lg shadow-sm">
                  {player.position}
                </span>
                {player.is_underrated && (
                  <span className="text-xs font-extrabold text-amber-300 bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border border-amber-400/35 px-3 py-1 rounded-lg flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" /> Underrated
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
                {player.name}
              </h1>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 text-white font-bold bg-[#0F1420]/80 border border-white/[0.06] px-2.5 py-1 rounded-lg">
                  <Shield className="w-3.5 h-3.5 text-cyan-400" /> {player.club_name}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />{' '}
                  {player.nationality_flag} {player.nationality}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" /> {player.age}{' '}
                  Tahun
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-300 font-extrabold bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-1 rounded-lg">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />{' '}
                  {player.market_value || '-'}
                </span>
              </div>
            </div>
          </div>

          {/* STATISTIK UTAMA (HIGHLIGHT CARDS) */}
          <div className="grid grid-cols-3 gap-3 w-full md:w-auto shrink-0">
            <div className="bg-gradient-to-b from-[#151C2E] to-[#0F1420] border border-white/[0.08] p-3.5 sm:p-4 rounded-2xl text-center flex flex-col items-center justify-center min-w-[82px] sm:min-w-[96px] shadow-md relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
              <Trophy className="w-4 h-4 text-slate-300 mb-1" />
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                Main
              </p>
              <p className="text-xl sm:text-2xl font-black text-white mt-0.5">
                {player.matches ?? 0}
              </p>
            </div>

            <div className="bg-gradient-to-b from-[#152136] to-[#0F1420] border border-cyan-400/25 p-3.5 sm:p-4 rounded-2xl text-center flex flex-col items-center justify-center min-w-[82px] sm:min-w-[96px] shadow-md relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent pointer-events-none" />
              <Target className="w-4 h-4 text-cyan-400 mb-1" />
              <p className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">
                Gol
              </p>
              <p className="text-xl sm:text-2xl font-black bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent mt-0.5">
                {player.goals ?? 0}
              </p>
            </div>

            <div className="bg-gradient-to-b from-[#142628] to-[#0F1420] border border-emerald-400/25 p-3.5 sm:p-4 rounded-2xl text-center flex flex-col items-center justify-center min-w-[82px] sm:min-w-[96px] shadow-md relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent pointer-events-none" />
              <Zap className="w-4 h-4 text-emerald-400 mb-1" />
              <p className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">
                Assist
              </p>
              <p className="text-xl sm:text-2xl font-black bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent mt-0.5">
                {player.assists ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== GRID INFORMASI SPESIFIKASI & RIWAYAT KARIR ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PANEL SPESIFIKASI BIODATA */}
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] p-6 rounded-3xl border border-white/[0.07] space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/75 via-cyan-400/50 to-transparent pointer-events-none" />

          <div className="flex items-center gap-2.5 text-white font-extrabold text-base border-b border-white/[0.07] pb-3.5">
            <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center">
              <Award className="w-4 h-4 text-cyan-400" />
            </div>
            <span>Attributes &amp; Spesifikasi</span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.05]">
              <span className="text-slate-300/85 flex items-center gap-2">
                <Hash className="w-4 h-4 text-cyan-400 shrink-0" /> Nomor Punggung
              </span>
              <span className="text-white font-extrabold">
                {player.number ? `#${player.number}` : '-'}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.05]">
              <span className="text-slate-300/85 flex items-center gap-2">
                <Ruler className="w-4 h-4 text-cyan-400 shrink-0" /> Tinggi Badan
              </span>
              <span className="text-white font-bold">{player.height || '-'}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.05]">
              <span className="text-slate-300/85 flex items-center gap-2">
                <Footprints className="w-4 h-4 text-cyan-400 shrink-0" /> Kaki Dominan
              </span>
              <span className="text-white font-bold">
                {player.preferred_foot || '-'}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.05]">
              <span className="text-slate-300/85 flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400 shrink-0" /> Posisi Utama
              </span>
              <span className="text-white font-bold">{player.position}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.05]">
              <span className="text-slate-300/85 flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-400 shrink-0" /> Kebangsaan
              </span>
              <span className="text-white font-bold">
                {player.nationality_flag} {player.nationality}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5">
              <span className="text-slate-300/85 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" /> Nilai Pasar
              </span>
              <span className="text-emerald-400 font-extrabold">
                {player.market_value || '-'}
              </span>
            </div>
          </div>
        </div>

        {/* PANEL RIWAYAT KARIR (MAKSIMAL 2 KLUB: SEKARANG & SEBELUMNYA) */}
        <div className="lg:col-span-2 bg-gradient-to-b from-[#1D2436] to-[#171C2A] p-6 rounded-3xl border border-white/[0.07] space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/75 via-cyan-400/45 to-transparent pointer-events-none" />

          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
            <div className="flex items-center gap-2.5 text-white font-extrabold text-base">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
                <History className="w-4 h-4 text-emerald-400" />
              </div>
              <span>Riwayat Klub Terakhir</span>
            </div>
          </div>

          {limitedHistory.length > 0 ? (
            <div className="space-y-3.5">
              {limitedHistory.map((club, idx) => {
                const isCurrent = idx === 0;
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      isCurrent
                        ? 'bg-gradient-to-r from-[#151F33] via-[#12192A] to-[#0F1420] border-cyan-400/35 shadow-lg shadow-cyan-500/5'
                        : 'bg-[#0F1420]/75 border-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                          isCurrent
                            ? 'bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border-cyan-400/35 text-cyan-300'
                            : 'bg-white/[0.04] border-white/10 text-textSecondary'
                        }`}
                      >
                        {isCurrent ? (
                          <Shield className="w-5 h-5" />
                        ) : (
                          <ArrowRightLeft className="w-5 h-5" />
                        )}
                      </div>

                      <div>
                        <h4 className="text-sm font-extrabold text-white">
                          {club}
                        </h4>
                        <p className="text-[11px] text-slate-300/80 mt-0.5">
                          {isCurrent
                            ? 'Klub Aktif Saat Ini'
                            : 'Klub Terakhir Sebelum Ini'}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-extrabold px-3 py-1 rounded-lg shrink-0 border ${
                        isCurrent
                          ? 'bg-gradient-to-r from-blue-500/15 to-cyan-500/10 text-cyan-300 border-cyan-400/30'
                          : 'bg-white/[0.04] text-textSecondary border-white/10'
                      }`}
                    >
                      {isCurrent ? 'Klub Saat Ini' : 'Sebelumnya'}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-textSecondary py-4">
              Riwayat karir belum tercatat di database.
            </p>
          )}

          {/* CATATAN TAMBAHAN PEMAIN UNDERRATED */}
          {player.is_underrated && player.underrated_reason && (
            <div className="mt-4 p-4 bg-gradient-to-r from-amber-500/15 to-yellow-500/5 border border-amber-400/30 rounded-2xl">
              <h4 className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5 mb-1">
                <Sparkles className="w-4 h-4 text-amber-400" /> Catatan Analis Rapor
              </h4>
              <p className="text-xs text-amber-100/85 leading-relaxed">
                {player.underrated_reason}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PlayerDetailClient({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-3xl flex flex-col items-center justify-center h-96 text-textSecondary gap-3 shadow-lg shadow-black/20">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="text-xs font-semibold text-slate-300">
            Memuat profil pemain...
          </p>
        </div>
      }
    >
      <PlayerDetailContent params={params} />
    </Suspense>
  );
}