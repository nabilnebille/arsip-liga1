'use client';

import React, { useEffect, useState, use, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Shield, MapPin, Calendar, Info, Award, Users, Palette, Trophy, UserCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ClubDetail {
  id: string;
  slug: string;
  name: string;
  short_name?: string;
  logo: string;
  stadium: string;
  city: string;
  founded_year?: number;
  description?: string;
  nickname?: string;
  supporter?: string;
  primary_color?: string;
  latest_achievement?: string;
  legendary_players?: string[] | string;
}

const FALLBACK_CLUBS: Record<string, ClubDetail> = {
  'arema-fc': {
    id: 'arema-fc',
    slug: 'arema-fc',
    name: 'Arema FC',
    short_name: 'AREMA',
    logo: 'https://upload.wikimedia.org/wikipedia/id/a/a3/Arema_FC_logo.svg',
    stadium: 'Stadion Kanjuruhan',
    city: 'Malang',
    founded_year: 1987,
    description: 'Arema FC merupakan klub sepak bola profesional Indonesia yang berasal dari Kota Malang, Jawa Timur. Didirikan pada 11 Agustus 1987, klub ini dikenal dengan julukan "Singo Edan" dan memiliki identitas warna biru yang menjadi kebanggaan masyarakat Malang.',
    nickname: 'Singo Edan',
    supporter: 'Aremania & Aremanita',
    primary_color: 'Biru & Biru Tua',
    latest_achievement: 'Juara Piala Presiden 2024',
    legendary_players: ['Kurnia Meiga', 'Ahmad Bustomi', 'Noh Alam Shah'],
  },
  'persib-bandung': {
    id: 'persib-bandung',
    slug: 'persib-bandung',
    name: 'Persib Bandung',
    short_name: 'PERSIB',
    logo: 'https://upload.wikimedia.org/wikipedia/id/0/0c/Persib_Bandung_logo.svg',
    stadium: 'Gelora Bandung Lautan Api',
    city: 'Bandung',
    founded_year: 1933,
    description: 'Persib Bandung adalah klub sepak bola profesional Indonesia yang berbasis di Bandung, Jawa Barat. Dikenal dengan julukan Pangeran Biru dan Maung Bandung, klub ini memiliki basis pendukung terkompak dan terbesar di Indonesia.',
    nickname: 'Pangeran Biru / Maung Bandung',
    supporter: 'Bobotoh / Viking',
    primary_color: 'Biru Utama & Putih',
    latest_achievement: 'Juara BRI Liga 1 2023/2024',
    legendary_players: ['Atep', 'I Made Wirawan', 'Robby Darwis'],
  },
};

function ClubDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [club, setClub] = useState<ClubDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchClubDetail() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('clubs')
          .select('*')
          .or(`slug.eq.${slug},id.eq.${slug}`)
          .maybeSingle();

        if (error || !data) {
          console.warn('Gagal mengambil detail dari Supabase, menggunakan fallback:', error?.message);
          setClub(FALLBACK_CLUBS[slug] || {
            id: slug,
            slug: slug,
            name: slug.replace(/-/g, ' ').toUpperCase(),
            short_name: 'LIGA 1',
            logo: 'https://placehold.co/120x120/1e3a8a/ffffff?text=KLUB',
            stadium: 'Stadion Utama',
            city: 'Kota Klub',
            founded_year: 1930,
            description: 'Informasi profil klub sedang diperbarui dalam basis data utama Arsip Digital BRI Liga 1.',
            nickname: '-',
            supporter: '-',
            primary_color: '-',
            latest_achievement: '-',
            legendary_players: [],
          });
        } else {
          setClub(data);
        }
      } catch (err) {
        console.error('Error fetching club detail:', err);
        setClub(FALLBACK_CLUBS[slug] || null);
      } finally {
        setLoading(false);
      }
    }

    fetchClubDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-textSecondary gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-accentBlue" />
        <p className="text-xs font-semibold">Memuat profil klub...</p>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="text-center py-12 text-white">
        <p className="text-lg font-bold">Klub tidak ditemukan</p>
        <Link href="/klub" className="text-accentBlue text-xs mt-2 inline-block hover:underline">
          &larr; Kembali ke daftar klub
        </Link>
      </div>
    );
  }

  // Normalisasi data pemain legendaris
  const legends: string[] = Array.isArray(club.legendary_players)
    ? club.legendary_players
    : typeof club.legendary_players === 'string'
    ? (club.legendary_players as string).split(',').map((item) => item.trim())
    : [];

  return (
    <div className="space-y-6">
      <Link
        href="/klub"
        className="inline-flex items-center text-xs font-semibold text-textSecondary hover:text-white transition gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Klub
      </Link>

      {/* HEADER CARD KLUB */}
      <div className="bg-[#1A1F2E] rounded-3xl border border-white/[0.06] p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 z-10 text-center sm:text-left">
          <div className="w-28 h-28 bg-[#0F1420] rounded-2xl border border-white/10 p-3 flex items-center justify-center shrink-0 shadow-2xl">
            <img src={club.logo} alt={club.name} className="max-w-full max-h-full object-contain" />
          </div>

          <div className="space-y-3">
            <span className="text-xs font-bold text-accentBlue bg-accentBlue/10 border border-accentBlue/20 px-3 py-1 rounded-lg">
              {club.short_name || 'LIGA 1'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{club.name}</h1>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-textSecondary">
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-accentBlue" /> {club.stadium || 'Stadion Utama'}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-accentBlue" /> {club.city || 'Kota'}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-accentBlue" /> Berdiri Tahun {club.founded_year || '-'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* DETAIL INFORMASI & SPESIFIKASI */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* DESKRIPSI & SEJARAH */}
        <div className="lg:col-span-2 bg-[#1A1F2E] p-6 rounded-3xl border border-white/[0.06] space-y-4">
          <div className="flex items-center gap-2 text-white font-bold text-base border-b border-white/[0.06] pb-3">
            <Info className="w-5 h-5 text-accentBlue" /> Profil & Sejarah Klub
          </div>
          <p className="text-xs text-textSecondary leading-relaxed whitespace-pre-line">
            {club.description ||
              `${club.name} merupakan salah satu tim kompetitif di kasta tertinggi sepak bola Indonesia (BRI Liga 1). Bermarkas di ${club.city || 'kota asalnya'}, klub ini bertanding di ${club.stadium || 'stadion kandangnya'}.`}
          </p>
        </div>

        {/* SPESIFIKASI KLUB LENGKAP */}
        <div className="bg-[#1A1F2E] p-6 rounded-3xl border border-white/[0.06] space-y-4">
          <div className="flex items-center gap-2 text-white font-bold text-base border-b border-white/[0.06] pb-3">
            <Award className="w-5 h-5 text-accentGreen" /> Spesifikasi Klub
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.04]">
              <span className="text-textSecondary">Kota Asal</span>
              <span className="text-white font-semibold">{club.city || '-'}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.04]">
              <span className="text-textSecondary">Stadion Kandang</span>
              <span className="text-white font-semibold">{club.stadium || '-'}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.04]">
              <span className="text-textSecondary">Tahun Berdiri</span>
              <span className="text-white font-semibold">{club.founded_year || '-'}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.04]">
              <span className="text-textSecondary">Julukan</span>
              <span className="text-accentBlue font-bold text-right">{club.nickname || '-'}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.04]">
              <span className="text-textSecondary">Supporter</span>
              <span className="text-white font-semibold text-right">{club.supporter || '-'}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.04]">
              <span className="text-textSecondary">Warna Identitas</span>
              <span className="text-white font-semibold text-right">{club.primary_color || '-'}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-white/[0.04]">
              <span className="text-textSecondary">Prestasi Terakhir</span>
              <span className="text-amber-400 font-bold text-right">{club.latest_achievement || '-'}</span>
            </div>

            {/* PEMAIN LEGENDARIS */}
            <div className="pt-2">
              <span className="text-textSecondary block mb-2 font-medium">Pemain Legendaris:</span>
              <div className="flex flex-wrap gap-1.5">
                {legends.length > 0 ? (
                  legends.map((player, idx) => (
                    <span
                      key={idx}
                      className="bg-white/[0.06] border border-white/10 text-white text-[11px] px-2.5 py-1 rounded-md font-medium"
                    >
                      {player}
                    </span>
                  ))
                ) : (
                  <span className="text-textSecondary text-[11px]">-</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClubDetailClient({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center h-96 text-textSecondary gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-accentBlue" />
          <p className="text-xs font-semibold">Memuat profil klub...</p>
        </div>
      }
    >
      <ClubDetailContent params={params} />
    </Suspense>
  );
}