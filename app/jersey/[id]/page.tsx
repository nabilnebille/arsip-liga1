import { Suspense } from 'react';
import { connection } from 'next/server';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Shirt,
  Sparkles,
  Tag,
  Calendar,
  Shield,
  Award,
  ExternalLink,
  Loader2,
} from 'lucide-react';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  const { data: jersey } = await supabase
    .from('jerseys')
    .select('club_name, season, kit_type')
    .eq('id', decodedId)
    .single();

  if (!jersey) {
    return {
      title: 'Detail Jersey | Arsip Digital BRI Liga 1',
    };
  }

  return {
    title: `Jersey ${jersey.club_name} (${jersey.season}) | Arsip Digital BRI Liga 1`,
    description: `Detail kostum ${jersey.kit_type || 'Home'} ${jersey.club_name} musim ${jersey.season}.`,
  };
}

function getKitTheme(type: string) {
  const normalized = type.toLowerCase().trim();

  if (normalized === 'home') {
    return {
      badge: 'border-cyan-400/35 bg-cyan-500/15 text-cyan-300 shadow-sm shadow-cyan-500/10',
      topLine: 'from-transparent via-cyan-400/80 via-blue-500/50 to-transparent',
      glowPrimary: 'bg-blue-500/15',
      glowSecondary: 'bg-cyan-400/12',
      iconBox: 'border-cyan-400/30 bg-blue-500/15 text-cyan-300',
      stageBorder: 'border-cyan-400/20',
      stageGlow: 'bg-cyan-400/10',
      accentText: 'text-cyan-300',
      titleGradient: 'from-white via-blue-100 to-cyan-200',
    };
  }

  if (normalized === 'away') {
    return {
      badge: 'border-sky-300/35 bg-slate-200/10 text-sky-200 shadow-sm shadow-sky-400/10',
      topLine: 'from-transparent via-sky-300/75 via-cyan-400/45 to-transparent',
      glowPrimary: 'bg-sky-400/15',
      glowSecondary: 'bg-blue-500/10',
      iconBox: 'border-sky-300/30 bg-sky-400/15 text-sky-200',
      stageBorder: 'border-sky-300/20',
      stageGlow: 'bg-sky-300/10',
      accentText: 'text-sky-300',
      titleGradient: 'from-white via-slate-100 to-sky-200',
    };
  }

  if (normalized === 'third') {
    return {
      badge: 'border-amber-400/35 bg-amber-500/15 text-amber-300 shadow-sm shadow-amber-500/10',
      topLine: 'from-transparent via-amber-400/85 via-yellow-300/45 to-transparent',
      glowPrimary: 'bg-amber-400/15',
      glowSecondary: 'bg-orange-500/10',
      iconBox: 'border-amber-400/30 bg-amber-400/15 text-amber-300',
      stageBorder: 'border-amber-400/20',
      stageGlow: 'bg-amber-400/10',
      accentText: 'text-amber-300',
      titleGradient: 'from-white via-amber-100 to-amber-300',
    };
  }

  return {
    badge: 'border-purple-400/35 bg-purple-500/15 text-purple-300 shadow-sm shadow-purple-500/10',
    topLine: 'from-transparent via-purple-400/80 via-fuchsia-400/45 to-transparent',
    glowPrimary: 'bg-purple-500/15',
    glowSecondary: 'bg-indigo-500/12',
    iconBox: 'border-purple-400/30 bg-purple-500/15 text-purple-300',
    stageBorder: 'border-purple-400/20',
    stageGlow: 'bg-purple-400/10',
    accentText: 'text-purple-300',
    titleGradient: 'from-white via-purple-100 to-fuchsia-200',
  };
}

function toClubSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function JerseyDetailContent({ id }: { id: string }) {
  await connection();

  const decodedId = decodeURIComponent(id);

  const { data: row, error } = await supabase
    .from('jerseys')
    .select('*')
    .eq('id', decodedId)
    .single();

  if (error || !row) {
    notFound();
  }

  const clubName = row.club_name || row.club || row.team_name || 'Klub Liga 1';
  const season = row.season || row.season_code || '2025/2026';
  const kitType = row.kit_type || row.type || row.category || 'Home';
  const apparel = row.apparel || row.brand || row.manufacturer || '-';
  const sponsor = row.sponsor || row.main_sponsor || '-';
  const color = row.color || row.primary_color || '-';
  const imageUrl = row.image_url || row.image || row.photo_url || '';
  const description =
    row.description ||
    row.notes ||
    `Kostum resmi ${clubName} untuk kompetisi BRI Liga 1 musim ${season}.`;

  const theme = getKitTheme(kitType);

  // Ambil koleksi jersey lain dari klub yang sama
  const { data: relatedRows } = await supabase
    .from('jerseys')
    .select('*')
    .neq('id', decodedId)
    .eq('club_name', clubName)
    .order('season', { ascending: false })
    .limit(4);

  const relatedJerseys = relatedRows || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Breadcrumb & Tombol Kembali */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-textSecondary">
          <Link href="/" className="hover:text-cyan-300 transition">
            Beranda
          </Link>
          <span>&gt;</span>
          <Link href="/jersey" className="hover:text-cyan-300 transition">
            Jersey
          </Link>
          <span>&gt;</span>
          <span className="font-bold text-white">
            {clubName} ({season})
          </span>
        </div>

        <Link
          href="/jersey"
          className="inline-flex items-center gap-2 bg-gradient-to-b from-[#1D2436] to-[#161B28] hover:border-cyan-400/45 border border-white/[0.08] px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all group shadow-sm w-fit"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-cyan-400 group-hover:-translate-x-0.5 transition-transform" />
          <span>Kembali ke Katalog Jersey</span>
        </Link>
      </div>

      {/* Konten Utama 2 Kolom */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kolom Kiri (5 Kolom): Showcase Visual Jersey */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] p-6 md:p-8 relative overflow-hidden shadow-xl shadow-black/25">
          {/* Garis Aksentuasi Atas */}
          <div
            className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${theme.topLine} pointer-events-none`}
          />
          <div
            className={`absolute -right-12 -top-12 w-56 h-56 rounded-full blur-3xl pointer-events-none ${theme.glowPrimary}`}
          />

          <div className="flex items-center justify-between gap-2 relative z-10">
            <span
              className={`rounded-lg border px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${theme.badge}`}
            >
              {kitType} KIT
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-[#0F1420]/90 px-3 py-1 text-xs font-extrabold text-slate-200 shadow-sm">
              Musim {season}
            </span>
          </div>

          <div
            className={`my-6 flex h-[360px] sm:h-[400px] w-full items-center justify-center rounded-2xl border ${theme.stageBorder} bg-gradient-to-b from-[#131826] to-[#0B0F19] shadow-inner relative overflow-hidden group ${
              imageUrl ? 'p-0' : 'p-8'
            }`}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={`Jersey ${clubName} ${season}`}
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
            ) : (
              <>
                <div
                  className={`w-44 h-44 rounded-full blur-3xl absolute pointer-events-none ${theme.stageGlow}`}
                />
                <div className="relative z-10 flex flex-col items-center justify-center gap-3.5 text-center">
                  <div
                    className={`flex h-28 w-28 items-center justify-center rounded-3xl border ${theme.iconBox} shadow-lg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105`}
                  >
                    <Shirt className="h-14 w-14" />
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-slate-300">
                    {color}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.07] pt-4 text-xs relative z-10">
            <span className="text-slate-400 font-medium">Profil &amp; Sejarah Klub</span>
            <Link
              href={`/klub/${toClubSlug(clubName)}`}
              className="inline-flex items-center gap-1.5 font-extrabold text-cyan-300 transition-colors hover:text-cyan-200 group/link"
            >
              <span>Lihat Profil {clubName}</span>
              <ExternalLink className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Kolom Kanan (7 Kolom): Header Klub, Spesifikasi & Filosofi Desain */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          {/* Header & Spesifikasi Kostum */}
          <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] p-6 md:p-8 relative overflow-hidden shadow-xl shadow-black/25 space-y-6">
            <div
              className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${theme.topLine} pointer-events-none`}
            />
            <div
              className={`absolute -right-14 -top-14 w-64 h-64 rounded-full blur-3xl pointer-events-none ${theme.glowSecondary}`}
            />

            <div className="flex items-start gap-4 border-b border-white/[0.07] pb-5 relative z-10">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${theme.iconBox} shadow-md`}
              >
                <Shirt className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider ${theme.accentText}`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Arsip Kostum {kitType} &bull; {season}
                </span>
                <h1
                  className={`mt-1 text-2xl font-black uppercase tracking-tight bg-gradient-to-r ${theme.titleGradient} bg-clip-text text-transparent md:text-4xl`}
                >
                  {clubName}
                </h1>
              </div>
            </div>

            {/* Grid 4 Kartu Spesifikasi */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 relative z-10">
              <div className="rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#151C2E] to-[#0F1420] p-4 shadow-sm">
                <span className="flex items-center gap-1.5 text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  <Tag className="h-3.5 w-3.5 text-cyan-400" />
                  Apparel Resmi
                </span>
                <span className="mt-1.5 block text-sm font-extrabold text-white">
                  {apparel}
                </span>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#151C2E] to-[#0F1420] p-4 shadow-sm">
                <span className="flex items-center gap-1.5 text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  <Award className="h-3.5 w-3.5 text-emerald-400" />
                  Sponsor Utama
                </span>
                <span className="mt-1.5 block text-sm font-extrabold text-white">
                  {sponsor}
                </span>
              </div>

              <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-b from-[#191B2B] to-[#0F1420] p-4 shadow-sm">
                <span className="block text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  Warna Dominan
                </span>
                <span className="mt-1.5 block text-sm font-extrabold bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent">
                  {color}
                </span>
              </div>

              <div className="rounded-2xl border border-cyan-400/20 bg-gradient-to-b from-[#152034] to-[#0F1420] p-4 shadow-sm">
                <span className="block text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  Musim Kompetisi
                </span>
                <span className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-extrabold text-cyan-300">
                  <Calendar className="h-4 w-4 text-cyan-400" />
                  {season}
                </span>
              </div>
            </div>
          </div>

          {/* Kartu Filosofi & Detail Desain */}
          <div className="flex-1 rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#1D2436] to-[#171C2A] p-6 md:p-8 relative overflow-hidden shadow-lg shadow-black/20 space-y-4">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/75 via-cyan-400/45 to-transparent pointer-events-none" />

            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-4">
              <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
                <Shield className="h-4 w-4 text-cyan-400" />
              </div>
              <h2 className="text-base font-extrabold text-white md:text-lg">
                Filosofi &amp; Detail Desain
              </h2>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-300/90">
              {description}
            </p>
          </div>
        </div>
      </div>

      {/* Koleksi Jersey Lainnya dari Klub yang Sama */}
      {relatedJerseys.length > 0 && (
        <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#1D2436] to-[#171C2A] p-6 md:p-8 relative overflow-hidden shadow-lg shadow-black/20 space-y-5">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/75 via-cyan-400/50 to-transparent pointer-events-none" />

          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center">
                <Shirt className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <h2 className="text-base font-extrabold text-white">
                Koleksi Lainnya dari {clubName}
              </h2>
            </div>

            <Link
              href="/jersey"
              className="text-xs font-extrabold text-cyan-400 transition-colors hover:text-cyan-300"
            >
              Lihat Semua &gt;
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedJerseys.map((item: Record<string, any>) => {
              const itemImg = item.image_url || item.image || item.photo_url || '';
              const itemType = item.kit_type || item.type || 'Home';
              const itemSeason = item.season || '2025/2026';

              return (
                <Link
                  key={item.id}
                  href={`/jersey/${encodeURIComponent(String(item.id))}`}
                  className="group flex items-center gap-3.5 rounded-2xl border border-white/[0.06] bg-gradient-to-b from-[#141926] to-[#0F1420] p-3.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-cyan-400/45 hover:shadow-lg hover:shadow-cyan-500/5"
                >
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#1A1F2E] group-hover:border-cyan-400/40 transition-colors ${
                      itemImg ? 'p-0' : 'p-2'
                    }`}
                  >
                    {itemImg ? (
                      <img
                        src={itemImg}
                        alt={item.club_name}
                        className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <Shirt className="h-7 w-7 text-cyan-400/80" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-extrabold uppercase text-cyan-400">
                      {itemType} &bull; {itemSeason}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                      {item.apparel || item.color || clubName}
                    </span>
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

export default async function JerseyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-3xl flex flex-col items-center justify-center gap-3 h-96 text-textSecondary shadow-lg shadow-black/20">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
          <p className="text-xs font-semibold text-slate-300">
            Memuat detail arsip jersey...
          </p>
        </div>
      }
    >
      <JerseyDetailContent id={id} />
    </Suspense>
  );
}