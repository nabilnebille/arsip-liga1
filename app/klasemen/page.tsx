import { Suspense } from 'react';
import { connection } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import StandingsClient, { StandingItem } from '@/components/StandingsClient';

export const metadata = {
  title: 'Klasemen & Rapor BRI Liga 1 - Arsip Digital',
  description: 'Tabel klasemen lengkap dan rapor performa klub BRI Liga 1 dari musim ke musim.',
};

function toSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function parseForm(rawForm: unknown): string[] {
  if (Array.isArray(rawForm)) {
    return rawForm.map((f) => String(f).trim()).filter(Boolean);
  }
  if (typeof rawForm === 'string' && rawForm.trim().length > 0) {
    if (rawForm.includes(',')) {
      return rawForm
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
    }
    return rawForm
      .replace(/[^A-Za-z]/g, '')
      .split('')
      .slice(0, 5);
  }
  return ['W', 'W', 'D', 'W', 'L'];
}

async function StandingsContent() {
  await connection();

  const [standingsRes, clubsRes] = await Promise.all([
    supabase
      .from('standings')
      .select('*')
      .order('points', { ascending: false }),
    supabase
      .from('clubs')
      .select('name, slug, code, short_name, logo, logo_url'),
  ]);

  const clubMap = new Map<
    string,
    { slug: string; code: string; logo: string }
  >();

  (clubsRes.data || []).forEach((c: Record<string, any>) => {
    if (c.name) {
      const clubInfo = {
        slug: c.slug || toSlug(c.name),
        code: c.short_name || c.code || c.abbr || c.name.slice(0, 3).toUpperCase(),
        logo: c.logo || c.logo_url || c.club_logo || c.image_url || c.badge_url || '',
      };
      clubMap.set(c.name.toLowerCase().trim(), clubInfo);

      if (Array.isArray(c.aliases)) {
        c.aliases.forEach((alias: string) => {
          if (alias) clubMap.set(alias.toLowerCase().trim(), clubInfo);
        });
      }
    }
  });

  const normalizedStandings: StandingItem[] = (standingsRes.data || []).map(
    (row: Record<string, any>, idx: number) => {
      const clubName = String(
        row.club_name || row.team_name || row.club || 'Klub Liga 1'
      ).trim();
      const info = clubMap.get(clubName.toLowerCase());
      const gf = Number(row.goals_for ?? row.gf ?? row.gm ?? 0);
      const ga = Number(row.goals_against ?? row.ga ?? row.gk ?? 0);

      return {
        id: String(row.id ?? `std-${idx}`),
        season: String(row.season || row.season_code || row.year || '2025/2026').trim(),
        position: Number(row.position ?? row.rank ?? 0),
        club_name: clubName,
        club_slug: info?.slug || toSlug(clubName),
        club_code:
          row.club_code ||
          info?.code ||
          clubName.slice(0, 3).toUpperCase(),
        club_logo: info?.logo || row.club_logo || '',
        played: Number(row.played ?? row.matches ?? row.main ?? 0),
        won: Number(row.won ?? row.win ?? row.m ?? 0),
        drawn: Number(row.drawn ?? row.draw ?? row.s ?? 0),
        lost: Number(row.lost ?? row.loss ?? row.k ?? 0),
        goals_for: gf,
        goals_against: ga,
        goal_difference: Number(row.goal_difference ?? row.gd ?? row.sg ?? gf - ga),
        points: Number(row.points ?? row.pts ?? row.poin ?? 0),
        form: parseForm(row.form ?? row.last_5),
        is_promoted: typeof row.is_promoted === 'boolean' ? row.is_promoted : null,
        is_relegated: typeof row.is_relegated === 'boolean' ? row.is_relegated : null,
      };
    }
  );

  const uniqueSeasons = Array.from(
    new Set(normalizedStandings.map((s) => s.season).filter(Boolean))
  )
    .sort()
    .reverse();

  const seasons = uniqueSeasons.length > 0 ? uniqueSeasons : ['2025/2026'];

  return <StandingsClient standings={normalizedStandings} seasons={seasons} />;
}

export default function KlasemenPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center h-64 text-textSecondary gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-accentBlue" />
          <p className="text-xs font-semibold">Memuat tabel klasemen &amp; rapor...</p>
        </div>
      }
    >
      <StandingsContent />
    </Suspense>
  );
}