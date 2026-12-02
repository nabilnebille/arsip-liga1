import { Suspense } from 'react';
import { connection } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import ClubsDirectoryClient, { ClubItem } from '@/components/ClubsDirectoryClient';

export const metadata = {
  title: 'Sejarah Klub - BRI Liga 1',
  description: 'Direktori resmi klub peserta BRI Liga 1.',
};

async function ClubsDirectoryContent() {
  await connection();

  const [clubsRes, standingsRes] = await Promise.all([
    supabase
      .from('clubs')
      .select('*')
      .order('name', { ascending: true }),
    supabase
      .from('standings')
      .select('season, club_name'),
  ]);

  const rawClubs = clubsRes.data || [];
  const rawStandings = standingsRes.data || [];

  // Kumpulkan daftar musim berurutan dari tabel standings
  const allSeasons = Array.from(
    new Set(
      rawStandings
        .map((s: Record<string, any>) => String(s.season || '').trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  const latestSeason = allSeasons[allSeasons.length - 1] || '';

  // Peta nama klub -> daftar musim partisipasi di Liga 1
  const clubSeasonsMap = new Map<string, Set<string>>();
  rawStandings.forEach((s: Record<string, any>) => {
    const clubKey = String(s.club_name || '').toLowerCase().trim();
    const seasonVal = String(s.season || '').trim();
    if (clubKey && seasonVal) {
      if (!clubSeasonsMap.has(clubKey)) {
        clubSeasonsMap.set(clubKey, new Set());
      }
      clubSeasonsMap.get(clubKey)!.add(seasonVal);
    }
  });

  const clubs: ClubItem[] = rawClubs.map((club: Record<string, any>, idx: number) => {
    const seasonSet = new Set<string>();
    const mainKey = String(club.name || '').toLowerCase().trim();
    clubSeasonsMap.get(mainKey)?.forEach((sec) => seasonSet.add(sec));

    if (Array.isArray(club.aliases)) {
      club.aliases.forEach((alias: string) => {
        clubSeasonsMap.get(String(alias).toLowerCase().trim())?.forEach((sec) =>
          seasonSet.add(sec)
        );
      });
    }

    const seasonsPlayed = Array.from(seasonSet).sort((a, b) => a.localeCompare(b));
    const lastSeason = seasonsPlayed[seasonsPlayed.length - 1] || '';
    const isActive =
      seasonsPlayed.length > 0 && latestSeason
        ? seasonsPlayed.includes(latestSeason)
        : club.is_active !== false;

    return {
      id: String(club.id ?? club.slug ?? idx),
      slug: club.slug || String(club.id),
      name: club.name || 'Klub Liga 1',
      code:
        club.short_name ||
        club.code ||
        club.abbr ||
        (club.name ? club.name.slice(0, 3).toUpperCase() : 'CLB'),
      city: club.city || '-',
      stadium: club.stadium || 'Stadion Kandang',
      founded_year: String(club.founded_year || club.founded || club.established || '-'),
      nickname: club.nickname || club.julukan || '-',
      league: club.league || 'LIGA 1',
      logo:
        club.logo ||
        club.logo_url ||
        club.club_logo ||
        club.image_url ||
        club.badge_url ||
        '',
      is_active: isActive,
      seasons_played: seasonsPlayed,
      last_season: lastSeason,
    };
  });

  return <ClubsDirectoryClient clubs={clubs} />;
}

export default function KlubPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-3xl flex flex-col items-center justify-center h-64 text-textSecondary gap-3 shadow-lg shadow-black/20">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="text-xs font-semibold text-slate-300">
            Memuat database sejarah klub...
          </p>
        </div>
      }
    >
      <ClubsDirectoryContent />
    </Suspense>
  );
}