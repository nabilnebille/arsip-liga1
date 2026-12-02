import Link from 'next/link';
import { Compass, Home, Shield } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center py-8 px-2">
      <div className="w-full max-w-xl bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] rounded-3xl border border-white/[0.08] p-7 sm:p-10 relative overflow-hidden shadow-2xl shadow-black/35 text-center space-y-6">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/85 via-rose-500/45 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -right-14 -top-14 w-56 h-56 bg-blue-500/15 rounded-full blur-3xl pointer-events-none"
        />

        <div className="relative z-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-rose-300 bg-[#0F1420]/90 border border-rose-500/30 px-3.5 py-1 rounded-full">
            <Compass className="w-3.5 h-3.5 text-rose-400" />
            404 &bull; Halaman Tidak Ditemukan
          </span>

          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Data Arsip Tidak Tersedia
          </h1>

          <p className="text-xs sm:text-sm text-slate-300/85 max-w-md mx-auto leading-relaxed">
            Halaman atau profil yang kamu cari belum terdaftar di database BRI Liga 1.
          </p>
        </div>

        <div className="relative z-10 pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-110 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/25 transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            href="/klub"
            className="inline-flex items-center gap-2 bg-[#0F1420]/90 hover:border-cyan-400/45 border border-white/[0.08] text-slate-300 hover:text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all"
          >
            <Shield className="w-4 h-4 text-cyan-400" />
            <span>Daftar Klub</span>
          </Link>
        </div>
      </div>
    </div>
  );
}