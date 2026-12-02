'use client';

import React from 'react';
import {
  Info,
  Database,
  Code2,
  ShieldCheck,
  Cpu,
  Zap,
  Globe,
  Layers,
  Sparkles,
  Server,
  Activity,
  Lock,
} from 'lucide-react';

export default function AboutPage() {
  const techStack = [
    {
      name: 'Next.js 16 (App Router)',
      category: 'Framework Frontend',
      desc: 'Server-side rendering, Turbopack, & Suspense streaming untuk performa tinggi.',
      icon: Code2,
      iconStyle: 'text-white bg-white/10 border-white/20',
      topLine: 'from-white/60 via-slate-300/30 to-transparent',
      hoverBorder: 'hover:border-white/30',
    },
    {
      name: 'Supabase Cloud Suite',
      category: 'Database, Auth & Storage',
      desc: 'PostgreSQL relasional live, Supabase Auth, Row Level Security (RLS), dan Storage untuk aset media.',
      icon: Database,
      iconStyle: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
      topLine: 'from-emerald-400/80 via-teal-300/40 to-transparent',
      hoverBorder: 'hover:border-emerald-400/45',
    },
    {
      name: 'Tailwind CSS',
      category: 'Styling & UI',
      desc: 'Dark navy glassmorphism dengan skema warna khusus dashboard olahraga.',
      icon: Cpu,
      iconStyle: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30',
      topLine: 'from-blue-500/80 via-cyan-400/45 to-transparent',
      hoverBorder: 'hover:border-cyan-400/45',
    },
    {
      name: 'Lucide React',
      category: 'Icon System',
      desc: 'Ikon vektor presisi tinggi untuk visualisasi statistik sports dashboard.',
      icon: Layers,
      iconStyle: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
      topLine: 'from-amber-400/80 via-yellow-300/40 to-transparent',
      hoverBorder: 'hover:border-amber-400/45',
    },
  ];

  const features = [
    {
      title: 'Ruang Kurator Terproteksi (Full CRUD)',
      desc: 'Panel administrasi berbasis autentikasi kurator dan kebijakan Row Level Security (RLS) untuk pengelolaan arsip dan unggah media secara real-time.',
      icon: Lock,
      iconStyle: 'text-blue-300 bg-blue-500/15 border-blue-400/30',
      hoverBorder: 'hover:border-blue-400/40',
    },
    {
      title: 'Arsitektur Dual-Fetching & Resiliensi',
      desc: 'Mengutamakan data live dari Supabase PostgreSQL dengan fallback internal otomatis agar aplikasi tetap berjalan 100% tanpa crash.',
      icon: Zap,
      iconStyle: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30',
      hoverBorder: 'hover:border-cyan-400/40',
    },
    {
      title: 'Head-to-Head Comparison',
      desc: 'Mesin komparasi statistik antar pemain secara real-time dengan dual progress indicator.',
      icon: Activity,
      iconStyle: 'text-purple-300 bg-purple-500/15 border-purple-400/30',
      hoverBorder: 'hover:border-purple-400/40',
    },
    {
      title: 'Spotlight Underrated',
      desc: 'Analisis efisiensi performa pemain berdasarkan kontribusi riil di lapangan dibanding nilai pasar.',
      icon: Sparkles,
      iconStyle: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
      hoverBorder: 'hover:border-amber-400/40',
    },
  ];

  return (
    <div className="space-y-6 pt-4 sm:pt-6 pb-12">
      {/* ==================== HERO SECTION ==================== */}
      <div className="bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] rounded-3xl border border-white/[0.08] p-6 sm:p-8 lg:p-9 relative overflow-hidden space-y-5 shadow-xl shadow-black/25">
        {/* Garis Aksentuasi Atas */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/75 via-purple-400/55 to-transparent pointer-events-none" />

        {/* Ambient Glow */}
        <div className="absolute -right-14 -top-14 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 w-72 h-72 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-cyan-300 uppercase tracking-wider bg-[#0F1420]/90 border border-cyan-400/30 px-3 py-1 rounded-full shadow-sm shadow-cyan-500/10">
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tentang Proyek</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
            Arsip Digital Statistik &amp; Ensiklopedia BRI Liga 1
          </h1>

          <p className="text-xs sm:text-sm text-slate-300/85 max-w-3xl leading-relaxed">
            Platform arsip digital berkinerja tinggi yang dirancang untuk mencatat, mengkurasi, menganalisis, dan menyajikan data statistik pertandingan, profil pemain, galeri jersey, hingga rekam jejak klub kasta tertinggi sepak bola Indonesia secara interaktif dan presisi.
          </p>
        </div>

        {/* STATISTIK RINGKAS SISTEM */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-5 border-t border-white/[0.07]">
          <div className="bg-gradient-to-b from-[#151C2E] to-[#0F1420] p-4 rounded-2xl border border-white/[0.07] shadow-md">
            <p className="text-[10px] text-textSecondary uppercase font-bold tracking-wider">
              Total Klub
            </p>
            <p className="text-xl font-black text-white mt-1">18 Tim</p>
          </div>

          <div className="bg-gradient-to-b from-[#151C2E] to-[#0F1420] p-4 rounded-2xl border border-cyan-400/20 shadow-md">
            <p className="text-[10px] text-textSecondary uppercase font-bold tracking-wider">
              Arsip Musim
            </p>
            <p className="text-xl font-black bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent mt-1">
              2017 - 2026
            </p>
          </div>

          <div className="bg-gradient-to-b from-[#151C2E] to-[#0F1420] p-4 rounded-2xl border border-emerald-400/20 shadow-md">
            <p className="text-[10px] text-textSecondary uppercase font-bold tracking-wider">
              Keamanan &amp; API
            </p>
            <p className="text-xl font-black bg-gradient-to-r from-emerald-300 to-teal-400 bg-clip-text text-transparent mt-1">
              RLS Protected
            </p>
          </div>

          <div className="bg-gradient-to-b from-[#151C2E] to-[#0F1420] p-4 rounded-2xl border border-amber-400/20 shadow-md">
            <p className="text-[10px] text-textSecondary uppercase font-bold tracking-wider">
              Sistem Fallback
            </p>
            <p className="text-xl font-black bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent mt-1">
              Aktif
            </p>
          </div>
        </div>
      </div>

      {/* ==================== TECH STACK SECTION ==================== */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center">
            <Server className="w-4 h-4 text-cyan-400" />
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-white">
            Teknologi &amp; Arsitektur
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {techStack.map((tech, idx) => {
            const IconComp = tech.icon;
            return (
              <div
                key={idx}
                className={`group bg-gradient-to-b from-[#1D2436] to-[#161B28] p-5 rounded-2xl border border-white/[0.07] ${tech.hoverBorder} space-y-3.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/25 relative overflow-hidden`}
              >
                <div
                  className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${tech.topLine} opacity-75 group-hover:opacity-100 transition-opacity pointer-events-none`}
                />

                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shadow-sm ${tech.iconStyle}`}
                >
                  <IconComp className="w-5 h-5" />
                </div>

                <div>
                  <p className="text-[10px] text-textSecondary font-bold uppercase tracking-wider">
                    {tech.category}
                  </p>
                  <h3 className="text-sm font-extrabold text-white mt-0.5">
                    {tech.name}
                  </h3>
                  <p className="text-xs text-slate-300/80 mt-2 leading-relaxed">
                    {tech.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ==================== FITUR UNGGULAN APLIKASI ==================== */}
      <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] p-6 sm:p-8 rounded-3xl border border-white/[0.08] space-y-6 relative overflow-hidden shadow-xl shadow-black/25">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/75 via-cyan-400/55 to-transparent pointer-events-none" />
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-2.5 relative z-10">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
            <Globe className="w-4 h-4 text-emerald-400" />
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-white">
            Keunggulan Arsitektur &amp; Kurasi Data
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
          {features.map((feat, idx) => {
            const IconComp = feat.icon;
            return (
              <div
                key={idx}
                className={`bg-gradient-to-b from-[#141926] to-[#0F1420] p-5 rounded-2xl border border-white/[0.06] ${feat.hoverBorder} flex items-start gap-4 transition-all duration-300 hover:-translate-y-0.5`}
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-sm ${feat.iconStyle}`}
                >
                  <IconComp className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-white">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-300/80 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}