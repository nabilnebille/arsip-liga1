import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { Topbar } from '@/components/layout/Topbar';

export const metadata: Metadata = {
  title: {
    default: 'Arsip Digital BRI Liga 1 | Statistik & Ensiklopedia',
    template: '%s | Arsip Digital BRI Liga 1',
  },
  description:
    'Dashboard statistik, profil pemain, klasemen, perbandingan head-to-head, dan galeri jersey BRI Liga 1 terlengkap.',
  keywords: [
    'BRI Liga 1',
    'Sepak Bola Indonesia',
    'Statistik Pemain',
    'Klasemen Liga 1',
    'Persib',
    'Persija',
    'Persebaya',
  ],
  authors: [{ name: 'Arsip Digital BRI Liga 1' }],
  openGraph: {
    title: 'Arsip Digital BRI Liga 1 | Dashboard Statistik & Profil',
    description:
      'Akses statistik pemain, data klasemen live, dan analisis performa BRI Liga 1.',
    siteName: 'Arsip Digital BRI Liga 1',
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Arsip Digital BRI Liga 1',
    description: 'Dashboard statistik & ensiklopedia interaktif BRI Liga 1.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <body className="bg-[#0B0F19] text-slate-100 antialiased min-h-screen flex flex-col selection:bg-cyan-400/30 selection:text-white relative overflow-x-hidden">
        {/* Ambient Glow Latar Belakang Utama */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-16 left-1/3 w-[520px] h-[280px] bg-cyan-500/[0.045] rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-0 right-12 w-[440px] h-[260px] bg-blue-600/[0.05] rounded-full blur-3xl"
        />

        {/* Sticky Top-Navbar Glassmorphism */}
        <Suspense
          fallback={
            <header className="sticky top-0 z-50 h-16 w-full bg-[#0D121E]/85 backdrop-blur-xl border-b border-white/[0.08]" />
          }
        >
          <Topbar />
        </Suspense>

        {/* Area Konten Utama Lebar Penuh */}
        <main className="flex-1 w-full bg-gradient-to-b from-[#0B0F19] via-[#0B0F19] to-[#080B13] relative z-10">
          <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}