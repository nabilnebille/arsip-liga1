import { Suspense } from 'react';
import { connection } from 'next/server';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LegendAvatar from '@/components/LegendAvatar';
import {
  ArrowLeft,
  Crown,
  Trophy,
  Award,
  Shield,
  Calendar,
  BookOpen,
  ArrowRight,
  Loader2,
} from 'lucide-react';

function toClubSlug(clubName: string) {
  return clubName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function getLegendBySlugOrId(slugOrId: string) {
  const decoded = decodeURIComponent(slugOrId);

  const { data: bySlug } = await supabase
    .from('legend_players')
    .select('*')
    .eq('slug', decoded)
    .maybeSingle();

  if (bySlug) return bySlug;

  const { data: byId } = await supabase
    .from('legend_players')
    .select('*')
    .eq('id', decoded)
    .maybeSingle();

  return byId;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const legend = await getLegendBySlugOrId(slug);

  if (!legend) {
    return {
      title: 'Profil Pemain Legend | Arsip Digital BRI Liga 1',
    };
  }

  return {
    title: `${legend.name} - Hall of Fame & Legenda | Arsip Digital BRI Liga 1`,
    description: legend.legacy_quote || `Profil karier dan sejarah legenda ${legend.name}.`,
  };
}

async function LegendDetailContent({ slug }: { slug: string }) {
  await connection();

  const legend = await getLegendBySlugOrId(slug);

  if (!legend) {
    notFound();
  }

  const iconicClubs: string[] = Array.isArray(legend.iconic_clubs)
    ? legend.iconic_clubs
    : [];

  const biographyParagraphs: string[] = legend.biography
    ? legend.biography.split(/\n\s*\n/).filter((p: string) => p.trim().length > 0)
    : [
        `${legend.name} merupakan salah satu sosok legendaris yang meninggalkan jejak penting dalam sejarah kompetisi sepak bola kasta tertinggi Indonesia.`,
      ];

  // Ambil daftar legenda lainnya untuk navigasi di bagian bawah
  const { data: otherLegendsData } = await supabase
    .from('legend_players')
    .select('*')
    .neq('id', legend.id)
    .order('name', { ascending: true })
    .limit(4);

  const otherLegends = otherLegendsData || [];

  return (
    <div className="space-y-6 pb-12">
      {/* BREADCRUMB & TOMBOL KEMBALI */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-textSecondary">
          <Link href="/" className="hover:text-amber-300 transition">
            Beranda
          </Link>
          <span>&gt;</span>
          <Link href="/pemain?tab=legend" className="hover:text-amber-300 transition">
            Pemain Legend
          </Link>
          <span>&gt;</span>
          <span className="font-bold text-amber-300">{legend.name}</span>
        </div>

        <Link
          href="/pemain?tab=legend"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-amber-300 transition bg-[#1A1F2E]/80 hover:bg-[#251F24] border border-white/[0.07] hover:border-amber-400/35 px-3.5 py-2 rounded-xl w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
          <span>Kembali ke Hall of Fame</span>
        </Link>
      </div>

      {/* ==================== HERO PROFILE CARD LEGENDA ==================== */}
      <div className="bg-gradient-to-br from-[#251F24] via-[#1A1F2E] to-[#131724] rounded-3xl border border-amber-400/25 p-6 md:p-8 relative overflow-hidden shadow-xl shadow-black/25">
        {/* Garis Aksentuasi Atas */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/85 via-yellow-300/50 to-transparent pointer-events-none" />

        {/* Ambient Glow Effects */}
        <div className="absolute -right-14 -top-14 w-72 h-72 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Foto Profil */}
            <div className="w-24 h-24 md:w-28 md:h-28 bg-gradient-to-b from-[#191824] to-[#0F1420] rounded-2xl border border-amber-400/35 overflow-hidden flex items-center justify-center shrink-0 shadow-xl shadow-amber-500/10">
              <LegendAvatar
                photo={legend.photo || legend.photo_url}
                name={legend.name}
                size="lg"
              />
            </div>

            {/* Identitas Utama */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300 bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border border-amber-400/35 px-3 py-1 rounded-full shadow-sm shadow-amber-500/10">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  Hall of Fame • Era {legend.era || '-'}
                </span>
                {legend.number && (
                  <span className="text-xs font-black text-amber-300 bg-[#0F1420]/90 border border-amber-400/35 px-2.5 py-1 rounded-lg shadow-sm">
                    #{legend.number}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-white via-amber-100 to-amber-300 bg-clip-text text-transparent">
                {legend.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span className="font-extrabold text-cyan-300 bg-[#0F1420]/90 border border-cyan-400/25 px-2.5 py-0.5 rounded-md">
                  {legend.position}
                </span>
                <span className="font-medium">
                  {legend.nationality_flag || '🇮🇩'} {legend.nationality || 'Indonesia'}
                </span>
              </div>
            </div>
          </div>

          {/* Ringkasan Statistik Karier */}
          <div className="grid grid-cols-3 gap-3 bg-gradient-to-b from-[#181B29] to-[#0F1420] p-4 rounded-2xl border border-amber-400/20 shrink-0 shadow-lg">
            <div className="text-center px-2.5">
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">
                Penampilan
              </p>
              <p className="text-lg sm:text-xl font-black text-white mt-0.5">
                {legend.career_appearances || 0}
              </p>
              <p className="text-[10px] text-slate-400">Laga</p>
            </div>

            <div className="text-center px-2.5 border-x border-white/10">
              <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                Total Gol
              </p>
              <p className="text-lg sm:text-xl font-black bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent mt-0.5">
                {legend.career_goals || 0}
              </p>
              <p className="text-[10px] text-slate-400">Gol</p>
            </div>

            <div className="text-center px-2.5">
              <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                Klub Ikonik
              </p>
              <p className="text-lg sm:text-xl font-black bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent mt-0.5">
                {iconicClubs.length}
              </p>
              <p className="text-[10px] text-slate-400">Klub</p>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== GRID KONTEN UTAMA (2 KOLOM) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri (2/3): Kutipan Legendaris & Biografi Lengkap */}
        <div className="lg:col-span-2 bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 md:p-8 space-y-6 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-yellow-300/35 to-transparent pointer-events-none" />

          <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-4">
            <div className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-amber-400" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Biografi &amp; Jejak Karier
            </h2>
          </div>

          {legend.legacy_quote && (
            <div className="flex items-start gap-3.5 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-transparent p-4.5 text-sm font-bold text-amber-200 leading-relaxed shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
                <Award className="w-4 h-4 text-amber-400" />
              </div>
              <p>&ldquo;{legend.legacy_quote}&rdquo;</p>
            </div>
          )}

          <div className="space-y-4 text-sm leading-relaxed text-slate-300/90">
            {biographyParagraphs.map((paragraph: string, idx: number) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Kolom Kanan (1/3): Prestasi Utama & Klub Ikonik */}
        <div className="lg:col-span-1 space-y-6">
          {/* Kartu Prestasi Utama */}
          <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-yellow-300/40 to-transparent pointer-events-none" />

            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-3.5">
              <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                <Trophy className="w-4 h-4 text-amber-400" />
              </div>
              <h2 className="text-base font-extrabold text-white">Prestasi Utama</h2>
            </div>

            <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-b from-[#141926] to-[#0F1420] p-4 space-y-2 shadow-inner">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" /> Masa Kejayaan ({legend.era || '-'})
              </span>
              <p className="text-xs sm:text-sm font-extrabold text-white leading-relaxed">
                {legend.achievements || 'Ikon & Legenda Kompetisi Liga Indonesia'}
              </p>
            </div>
          </div>

          {/* Kartu Klub Ikonik */}
          <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400/75 via-amber-400/40 to-transparent pointer-events-none" />

            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-3.5">
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center">
                <Shield className="w-4 h-4 text-cyan-400" />
              </div>
              <h2 className="text-base font-extrabold text-white">Klub Ikonik</h2>
            </div>

            {iconicClubs.length > 0 ? (
              <div className="space-y-2.5">
                {iconicClubs.map((club, idx) => (
                  <Link
                    key={idx}
                    href={`/klub/${toClubSlug(club)}`}
                    className="group flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#1C1B24] hover:to-[#0F1420] px-4 py-3 text-xs font-extrabold text-white hover:border-amber-400/45 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="group-hover:text-amber-300 transition">{club}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-textSecondary group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-textSecondary">Belum ada data klub ikonik.</p>
            )}
          </div>
        </div>
      </div>

      {/* ==================== LEGENDA LAINNYA ==================== */}
      {otherLegends.length > 0 && (
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/75 via-yellow-300/35 to-transparent pointer-events-none" />

          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                <Crown className="w-4 h-4 text-amber-400" />
              </div>
              <h2 className="text-base font-extrabold text-white">
                Legenda Lainnya di Hall of Fame
              </h2>
            </div>

            <Link
              href="/pemain?tab=legend"
              className="text-xs font-extrabold text-amber-400 hover:text-amber-300 transition"
            >
              Lihat Semua &gt;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherLegends.map((item: Record<string, any>) => {
              const itemSlug = item.slug || item.id;
              return (
                <Link
                  key={item.id}
                  href={`/pemain/legend/${encodeURIComponent(itemSlug)}`}
                  className="group flex items-center gap-3 bg-gradient-to-b from-[#141926] to-[#0F1420] border border-white/[0.06] hover:border-amber-400/45 rounded-2xl p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/5"
                >
                  <div className="w-12 h-12 bg-[#1A1F2E] rounded-xl border border-amber-400/25 group-hover:border-amber-400/50 overflow-hidden flex items-center justify-center shrink-0 transition">
                    <LegendAvatar
                      photo={item.photo || item.photo_url}
                      name={item.name}
                      size="sm"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-white truncate group-hover:text-amber-300 transition">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-300/75 truncate mt-0.5">
                      {item.position} • {item.era}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default async function LegendDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-3xl flex flex-col items-center justify-center h-64 text-textSecondary gap-3 shadow-lg shadow-black/20">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
          <p className="text-xs font-semibold text-slate-300">
            Memuat profil legenda...
          </p>
        </div>
      }
    >
      <LegendDetailContent slug={slug} />
    </Suspense>
  );
}