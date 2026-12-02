import { Suspense } from 'react';
import { connection } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import JerseyGallery, { JerseyItem } from '@/components/JerseyGallery';
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Arsip Jersey BRI Liga 1 - Arsip Digital',
  description: 'Katalog dan sejarah desain jersey resmi klub peserta BRI Liga 1 dari musim ke musim.',
};

async function JerseyArchiveContent() {
  await connection();

  const { data: rawJerseys, error } = await supabase
    .from('jerseys')
    .select('*')
    .order('season', { ascending: false });

  if (error || !rawJerseys) {
    return <JerseyGallery jerseys={[]} />;
  }

  const normalizedJerseys: JerseyItem[] = rawJerseys.map(
    (row: Record<string, any>, idx: number) => ({
      id: String(row.id ?? `jersey-${idx}`),
      club_name: row.club_name || row.club || row.team_name || 'Klub Liga 1',
      season: row.season || row.season_code || '2025/2026',
      kit_type: row.kit_type || row.type || row.category || 'Home',
      apparel: row.apparel || row.brand || row.manufacturer || '-',
      sponsor: row.sponsor || row.main_sponsor || '-',
      color: row.color || row.primary_color || '-',
      image_url: row.image_url || row.image || row.photo_url || '',
      description:
        row.description ||
        row.notes ||
        `Kostum resmi ${row.club_name || 'klub'} untuk kompetisi BRI Liga 1 musim ${
          row.season || '2025/2026'
        }.`,
    })
  );

  return <JerseyGallery jerseys={normalizedJerseys} />;
}

export default function JerseyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center h-64 text-textSecondary gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-accentBlue" />
          <p className="text-xs font-semibold">Memuat database arsip jersey...</p>
        </div>
      }
    >
      <JerseyArchiveContent />
    </Suspense>
  );
}