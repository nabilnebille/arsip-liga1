import { Suspense } from 'react';
import { connection } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import StatisticsAndHistoryClient, {
  StatPlayerItem,
  ClubSquadStat,
} from '@/components/StatisticsAndHistoryClient';

export const metadata = {
  title: 'Pusat Statistik & Sejarah Liga 1 - Arsip Digital',
  description:
    'Statistik lengkap BRI Liga 1, leaderboard pencetak gol, assist, jam terbang, serta linimasa sejarah Liga 1 Indonesia.',
};

function toSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function StatisticsPageContent() {
  await connection();

  const [playersRes, clubsRes] = await Promise.all([
    supabase.from('players').select('*'),
    supabase.from('clubs').select('name, slug'),
  ]);

  const rawPlayers = (playersRes.data || []) as Record<string, any>[];
  const rawClubs = (clubsRes.data || []) as Record<string, any>[];

  const clubSlugMap = new Map<string, string>();
  rawClubs.forEach((c) => {
    if (c.name) {
      clubSlugMap.set(c.name.toLowerCase().trim(), c.slug || toSlug(c.name));
    }
  });

  const normalizedPlayers: StatPlayerItem[] = rawPlayers.map((p, idx) => ({
    id: String(p.id ?? `pl-${idx}`),
    slug: p.slug || String(p.id),
    name: p.name || 'Pemain Liga 1',
    club_name: p.club_name || '-',
    position: p.position || 'Gelandang',
    nationality: p.nationality || 'Indonesia',
    age: Number(p.age || 0),
    photo: p.photo || p.photo_url || '',
    goals: Number(p.goals || 0),
    assists: Number(p.assists || 0),
    appearances: Number(p.appearances ?? p.matches ?? p.played ?? 0),
  }));

  // Ringkasan KPI
  const totalPlayers = normalizedPlayers.length;
  const totalGoals = normalizedPlayers.reduce((sum, p) => sum + p.goals, 0);
  const totalAssists = normalizedPlayers.reduce((sum, p) => sum + p.assists, 0);

  const validAges = normalizedPlayers.filter((p) => p.age > 0);
  const avgAge =
    validAges.length > 0
      ? (validAges.reduce((sum, p) => sum + p.age, 0) / validAges.length).toFixed(1)
      : '26.4';

  const localPlayers = normalizedPlayers.filter((p) =>
    p.nationality.toLowerCase().includes('indonesia')
  ).length;
  const foreignPlayers = Math.max(totalPlayers - localPlayers, 0);

  // Top 5 Leaderboard
  const topScorers = [...normalizedPlayers]
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 5);

  const topAssists = [...normalizedPlayers]
    .sort((a, b) => b.assists - a.assists)
    .slice(0, 5);

  const topAppearances = [...normalizedPlayers]
    .sort((a, b) => b.appearances - a.appearances)
    .slice(0, 5);

  // Distribusi Posisi
  const posGroups = [
    { label: 'Kiper', match: (pos: string) => pos.toLowerCase().includes('kiper') },
    { label: 'Bek', match: (pos: string) => pos.toLowerCase().includes('bek') },
    {
      label: 'Gelandang',
      match: (pos: string) => pos.toLowerCase().includes('gelandang'),
    },
    {
      label: 'Penyerang & Sayap',
      match: (pos: string) =>
        pos.toLowerCase().includes('penyerang') ||
        pos.toLowerCase().includes('sayap'),
    },
  ];

  const positionBreakdown = posGroups.map((group) => {
    const count = normalizedPlayers.filter((p) => group.match(p.position)).length;
    const percent = totalPlayers > 0 ? Math.round((count / totalPlayers) * 100) : 0;
    return { label: group.label, count, percent };
  });

  // Agregat Produktivitas per Klub
  const clubAggMap = new Map<
    string,
    { count: number; goals: number; ageSum: number; ageCount: number }
  >();

  normalizedPlayers.forEach((p) => {
    if (!p.club_name || p.club_name === '-') return;
    const current = clubAggMap.get(p.club_name) || {
      count: 0,
      goals: 0,
      ageSum: 0,
      ageCount: 0,
    };
    current.count += 1;
    current.goals += p.goals;
    if (p.age > 0) {
      current.ageSum += p.age;
      current.ageCount += 1;
    }
    clubAggMap.set(p.club_name, current);
  });

  const topClubStats: ClubSquadStat[] = Array.from(clubAggMap.entries())
    .map(([clubName, stat]) => ({
      club_name: clubName,
      club_slug: clubSlugMap.get(clubName.toLowerCase().trim()) || toSlug(clubName),
      player_count: stat.count,
      total_goals: stat.goals,
      avg_age:
        stat.ageCount > 0 ? (stat.ageSum / stat.ageCount).toFixed(1) : '26.0',
    }))
    .sort((a, b) => b.total_goals - a.total_goals)
    .slice(0, 5);

  return (
    <StatisticsAndHistoryClient
      summary={{
        totalGoals,
        totalAssists,
        avgAge,
        totalPlayers,
        localPlayers,
        foreignPlayers,
      }}
      topScorers={topScorers}
      topAssists={topAssists}
      topAppearances={topAppearances}
      positionBreakdown={positionBreakdown}
      topClubStats={topClubStats}
    />
  );
}

export default function StatistikPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-3xl flex flex-col items-center justify-center h-64 text-textSecondary gap-3 shadow-lg shadow-black/20">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="text-xs font-semibold text-slate-300">
            Memuat pusat statistik &amp; sejarah Liga 1...
          </p>
        </div>
      }
    >
      <StatisticsPageContent />
    </Suspense>
  );
}