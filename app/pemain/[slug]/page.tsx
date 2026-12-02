import type { Metadata } from 'next';
import { Suspense } from 'react';
import PlayerDetailClient from './PlayerDetailClient';
import { Loader2 } from 'lucide-react';

type Props = {
  params: Promise<{ slug: string }>;
};

// Metadata Dinamis (Server Component)
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  const formattedName = slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return {
    title: `${formattedName} - Profil & Statistik Pemain`,
    description: `Lihat statistik pertandingan, jumlah gol, assist, dan nilai pasar ${formattedName} di BRI Liga 1.`,
    openGraph: {
      title: `${formattedName} | Arsip Digital BRI Liga 1`,
      description: `Profil lengkap dan rekor statistik ${formattedName}.`,
    },
  };
}

export default async function PlayerDetailPage({ params }: Props) {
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
      <PlayerDetailClient params={params} />
    </Suspense>
  );
}