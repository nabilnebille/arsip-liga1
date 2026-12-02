import { Suspense } from 'react';
import { connection } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import HomeDashboardClient, {
  StandingRow,
  PlayerStatRow,
  FeaturedLegend,
} from '@/components/HomeDashboardClient';

export const metadata = {
  title: 'Arsip Digital BRI Liga 1 | Statistik & Sejarah Sepak Bola Indonesia',
  description:
    'Dashboard arsip digital BRI Liga 1: klasemen, top skor, top assist, profil pemain, legenda, dan sejarah klub.',
};

const FALLBACK_STANDINGS: StandingRow[] = [
  { rank: 1, club_name: 'Persib Bandung', club_slug: 'persib-bandung', club_code: 'PRSB', points: 50 },
  { rank: 2, club_name: 'Persija Jakarta', club_slug: 'persija-jakarta', club_code: 'PSJA', points: 47 },
  { rank: 3, club_name: 'Persebaya Surabaya', club_slug: 'persebaya-surabaya', club_code: 'PSBY', points: 44 },
  { rank: 4, club_name: 'Arema FC', club_slug: 'arema-fc', club_code: 'ARM', points: 41 },
  { rank: 5, club_name: 'PSM Makassar', club_slug: 'psm-makassar', club_code: 'PSM', points: 38 },
];

const FALLBACK_SCORERS: PlayerStatRow[] = [
  { id: 'sc-1', slug: 'david-da-silva', name: 'David da Silva', club_name: 'Persib Bandung', value: 19 },
  { id: 'sc-2', slug: 'alex-martins', name: 'Alex Martins', club_name: 'Dewa United', value: 16 },
  { id: 'sc-3', slug: 'gustavo-almeida', name: 'Gustavo Almeida', club_name: 'Persija Jakarta', value: 15 },
  { id: 'sc-4', slug: 'flavio-silva', name: 'Flavio Silva', club_name: 'Persebaya Surabaya', value: 13 },
];

const FALLBACK_ASSISTS: PlayerStatRow[] = [
  { id: 'as-1', slug: 'alexis-messidoro', name: 'Alexis Messidoro', club_name: 'Persis Solo', value: 11 },
  { id: 'as-2', slug: 'taisei-marukawa', name: 'Taisei Marukawa', club_name: 'Dewa United', value: 9 },
  { id: 'as-3', slug: 'ciro-alves', name: 'Ciro Alves', club_name: 'Persib Bandung', value: 8 },
  { id: 'as-4', slug: 'stefano-lilipaly', name: 'Stefano Lilipaly', club_name: 'Borneo FC', value: 8 },
];

function toSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function HomeDashboardContent() {
  await connection();

  const [
    clubsCountRes,
    playersCountRes,
    legendsCountRes,
    jerseysCountRes,
    clubsDataRes,
    standingsRes,
    scorersRes,
    assistsRes,
    legendsRes,
  ] = await Promise.all([
    supabase.from('clubs').select('*', { count: 'exact', head: true }),
    supabase.from('players').select('*', { count: 'exact', head: true }),
    supabase.from('legend_players').select('*', { count: 'exact', head: true }),
    supabase.from('jerseys').select('*', { count: 'exact', head: true }),
    supabase.from('clubs').select('name, slug, code, short_name, logo, logo_url'),
    supabase
      .from('standings')
      .select('*')
      .order('points', { ascending: false }),
    supabase
      .from('players')
      .select('id, slug, name, club_name, photo, photo_url, goals')
      .gt('goals', 0)
      .order('goals', { ascending: false })
      .limit(4),
    supabase
      .from('players')
      .select('id, slug, name, club_name, photo, photo_url, assists')
      .gt('assists', 0)
      .order('assists', { ascending: false })
      .limit(4),
    supabase
      .from('legend_players')
      .select('id, slug, name, position, era, career_goals, iconic_clubs, legacy_quote')
      .order('career_goals', { ascending: false })
      .limit(5),
  ]);

  const clubMap = new Map<
    string,
    { slug: string; code: string; logo?: string }
  >();
  (clubsDataRes.data || []).forEach((c: Record<string, any>) => {
    if (c.name) {
      clubMap.set(c.name.toLowerCase(), {
        slug: c.slug || toSlug(c.name),
        code: c.short_name || c.code || c.name.slice(0, 4).toUpperCase(),
        logo: c.logo || c.logo_url || '',
      });
    }
  });

  // Ambil hanya data dari musim terbaru & hindari duplikasi nama klub
  let topStandings: StandingRow[] = [];

  if (standingsRes.data && standingsRes.data.length > 0) {
    const rawRows = standingsRes.data as Record<string, any>[];
    const seasons = Array.from(
      new Set(
        rawRows
          .map((r) => String(r.season || r.season_code || r.year || '').trim())
          .filter(Boolean)
      )
    )
      .sort()
      .reverse();

    const latestSeason = seasons[0];
    const filteredBySeason = latestSeason
      ? rawRows.filter(
          (r) => String(r.season || r.season_code || r.year || '').trim() === latestSeason
        )
      : rawRows;

    const sortedRows = [...filteredBySeason].sort(
      (a, b) => Number(b.points || 0) - Number(a.points || 0)
    );

    const seenClubs = new Set<string>();
    const uniqueRows: Record<string, any>[] = [];

    for (const row of sortedRows) {
      const clubName = String(row.club_name || row.team_name || row.club || '').trim();
      if (!clubName) continue;
      const normalized = clubName.toLowerCase();
      if (!seenClubs.has(normalized)) {
        seenClubs.add(normalized);
        uniqueRows.push(row);
      }
      if (uniqueRows.length >= 5) break;
    }

    topStandings = uniqueRows.map((row, idx) => {
      const name = String(row.club_name || row.team_name || row.club || 'Klub Liga 1');
      const info = clubMap.get(name.toLowerCase());
      return {
        rank: idx + 1,
        club_name: name,
        club_slug: info?.slug || toSlug(name),
        club_code: info?.code || name.slice(0, 4).toUpperCase(),
        club_logo: info?.logo || row.club_logo || '',
        points: Number(row.points || 0),
      };
    });
  } else {
    topStandings = FALLBACK_STANDINGS.map((item) => {
      const info = clubMap.get(item.club_name.toLowerCase());
      return {
        ...item,
        club_logo: info?.logo || '',
      };
    });
  }

  const topScorers: PlayerStatRow[] =
    scorersRes.data && scorersRes.data.length > 0
      ? scorersRes.data.map((p: Record<string, any>) => ({
          id: String(p.id),
          slug: p.slug || String(p.id),
          name: p.name,
          club_name: p.club_name || '-',
          photo: p.photo || p.photo_url || '',
          value: Number(p.goals || 0),
        }))
      : FALLBACK_SCORERS;

  const topAssists: PlayerStatRow[] =
    assistsRes.data && assistsRes.data.length > 0
      ? assistsRes.data.map((p: Record<string, any>) => ({
          id: String(p.id),
          slug: p.slug || String(p.id),
          name: p.name,
          club_name: p.club_name || '-',
          photo: p.photo || p.photo_url || '',
          value: Number(p.assists || 0),
        }))
      : FALLBACK_ASSISTS;

  const featuredLegends: FeaturedLegend[] = (legendsRes.data || []).map(
    (l: Record<string, any>) => ({
      id: String(l.id),
      slug: l.slug || String(l.id),
      name: l.name,
      position: l.position || 'Legenda',
      era: l.era || '-',
      career_goals: Number(l.career_goals || 0),
      iconic_clubs: Array.isArray(l.iconic_clubs) ? l.iconic_clubs : [],
      legacy_quote: l.legacy_quote || '',
    })
  );

  const counts = {
    clubs: clubsCountRes.count ?? 18,
    players: playersCountRes.count ?? 562,
    legends: legendsCountRes.count ?? featuredLegends.length,
    jerseys: jerseysCountRes.count ?? 8,
  };

  return (
    <HomeDashboardClient
      counts={counts}
      topStandings={topStandings}
      topScorers={topScorers}
      topAssists={topAssists}
      featuredLegends={featuredLegends}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center h-80 text-textSecondary gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-accentBlue" />
          <p className="text-xs font-semibold">Memuat ringkasan arsip Liga 1...</p>
        </div>
      }
    >
      <HomeDashboardContent />
    </Suspense>
  );
}