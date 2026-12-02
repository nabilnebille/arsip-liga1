'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  Search,
  ChevronRight,
  X,
  Shield,
  User,
  Crown,
  Shirt,
  Trophy,
  Loader2,
  ArrowUpRight,
  Home,
  Users,
  BarChart2,
  Info,
  Menu,
  Database,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Beranda', fullLabel: 'Beranda', href: '/', icon: Home },
  { label: 'Pemain', fullLabel: 'Profil Pemain', href: '/pemain', icon: Users },
  { label: 'Klub', fullLabel: 'Sejarah Klub', href: '/klub', icon: Shield },
  { label: 'Jersey', fullLabel: 'Galeri Jersey', href: '/jersey', icon: Shirt },
  { label: 'Klasemen', fullLabel: 'Klasemen & Rapor', href: '/klasemen', icon: Trophy },
  { label: 'Statistik', fullLabel: 'Pusat Statistik', href: '/statistik', icon: BarChart2 },
  { label: 'Tentang', fullLabel: 'Tentang Arsip', href: '/tentang', icon: Info },
];

const AVAILABLE_SEASONS = [
  '2025/2026',
  '2024/2025',
  '2023/2024',
  '2022/2023',
  '2021/2022',
  '2019',
  '2018',
  '2017',
];

const SEGMENT_LABELS: Record<string, string> = {
  pemain: 'Profil Pemain',
  legend: 'Hall of Fame',
  klub: 'Sejarah Klub',
  jersey: 'Jersey',
  klasemen: 'Klasemen & Rapor',
  statistik: 'Pusat Statistik',
  tentang: 'Tentang Arsip',
  perbandingan: 'Perbandingan Pemain',
  admin: 'Ruang Kurator',
};

const UPPERCASE_WORDS = new Set([
  'fc',
  'ps',
  'psm',
  'psis',
  'psbs',
  'psim',
  'psms',
  'pss',
  'pstira',
  'persib',
  'persija',
  'persik',
  'persis',
  'persita',
  'persela',
  'persipura',
  'bali',
  'bri',
  'isl',
  'var',
]);

function formatSlugLabel(segment: string): string {
  const decoded = decodeURIComponent(segment);
  if (SEGMENT_LABELS[decoded.toLowerCase()]) {
    return SEGMENT_LABELS[decoded.toLowerCase()];
  }

  return decoded
    .split('-')
    .map((word) => {
      const lower = word.toLowerCase();
      if (UPPERCASE_WORDS.has(lower) && lower.length <= 4) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

interface SearchResultItem {
  id: string;
  category: 'KLUB' | 'PEMAIN' | 'LEGENDA' | 'JERSEY' | 'MUSIM';
  title: string;
  subtitle: string;
  href: string;
  image?: string;
}

function SafeResultThumb({
  image,
  category,
}: {
  image?: string;
  category: SearchResultItem['category'];
}) {
  const [hasError, setHasError] = useState(false);

  if (image && !hasError) {
    return (
      <img
        src={image}
        alt=""
        onError={() => setHasError(true)}
        className={`w-full h-full transition-transform duration-300 group-hover:scale-105 ${
          category === 'KLUB' ? 'object-contain p-1' : 'object-cover object-top'
        }`}
      />
    );
  }

  if (category === 'KLUB') return <Shield className="w-4 h-4 text-cyan-400" />;
  if (category === 'LEGENDA') return <Crown className="w-4 h-4 text-amber-400" />;
  if (category === 'JERSEY') return <Shirt className="w-4 h-4 text-purple-400" />;
  if (category === 'MUSIM') return <Trophy className="w-4 h-4 text-blue-400" />;
  return <User className="w-4 h-4 text-emerald-400" />;
}

export function Topbar() {
  const pathname = usePathname() || '/';
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
        router.push('/admin');
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsDropdownOpen(true);
      } else if (e.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Pencarian lintas modul dengan select('*') + fallback data lokal agar tidak gagal karena perbedaan nama kolom
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsSearching(false);
      setActiveIndex(0);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const lowerQuery = trimmed.toLowerCase();
      const combined: SearchResultItem[] = [];
      const seenIds = new Set<string>();

      const pushUnique = (item: SearchResultItem) => {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          combined.push(item);
        }
      };

      // 1. Cocokkan Musim
      AVAILABLE_SEASONS.filter((s) => s.toLowerCase().includes(lowerQuery)).forEach(
        (season) => {
          pushUnique({
            id: `season-${season}`,
            category: 'MUSIM',
            title: `Klasemen & Rapor Musim ${season}`,
            subtitle: 'Arsip Peringkat & Statistik Musiman',
            href: `/klasemen`,
          });
        }
      );

      // 2. Query Supabase secara aman menggunakan select('*')
      const [clubsRes, playersRes, legendsRes, jerseysRes] =
        await Promise.allSettled([
          supabase.from('clubs').select('*').limit(60),
          supabase.from('players').select('*').limit(200),
          supabase.from('legend_players').select('*').limit(100),
          supabase.from('jerseys').select('*').limit(100),
        ]);

      // Proses Klub dari Supabase
      if (clubsRes.status === 'fulfilled' && Array.isArray(clubsRes.value.data)) {
        clubsRes.value.data
          .filter((c: Record<string, any>) => {
            const name = String(c.name || c.club_name || c.title || '').toLowerCase();
            const city = String(c.city || c.homebase || '').toLowerCase();
            const short = String(c.short_name || c.code || '').toLowerCase();
            return (
              name.includes(lowerQuery) ||
              city.includes(lowerQuery) ||
              short.includes(lowerQuery)
            );
          })
          .slice(0, 4)
          .forEach((c: Record<string, any>) => {
            const clubTitle = c.name || c.club_name || c.title || 'Klub Liga 1';
            const clubSlug = c.slug || toSlug(clubTitle);
            pushUnique({
              id: `club-${clubSlug}`,
              category: 'KLUB',
              title: clubTitle,
              subtitle: c.city ? `Kota ${c.city} • Profil Klub` : 'Profil Sejarah Klub',
              href: `/klub/${encodeURIComponent(clubSlug)}`,
              image: c.logo || c.logo_url || c.badge || '',
            });
          });
      }

      // Proses Pemain Aktif dari Supabase
      if (playersRes.status === 'fulfilled' && Array.isArray(playersRes.value.data)) {
        playersRes.value.data
          .filter((p: Record<string, any>) => {
            const name = String(p.name || p.full_name || p.player_name || '').toLowerCase();
            const club = String(p.club_name || p.club || p.team || '').toLowerCase();
            const pos = String(p.position || p.pos || '').toLowerCase();
            return (
              name.includes(lowerQuery) ||
              club.includes(lowerQuery) ||
              pos.includes(lowerQuery)
            );
          })
          .slice(0, 5)
          .forEach((p: Record<string, any>) => {
            const playerName = p.name || p.full_name || p.player_name || 'Pemain';
            const playerSlug = p.slug || String(p.id || toSlug(playerName));
            pushUnique({
              id: `player-${playerSlug}`,
              category: 'PEMAIN',
              title: playerName,
              subtitle: `${p.club_name || p.club || 'BRI Liga 1'} • ${
                p.position || p.pos || 'Pemain'
              }`,
              href: `/pemain/${encodeURIComponent(playerSlug)}`,
              image: p.photo || p.photo_url || p.image || p.avatar || '',
            });
          });
      }

      // Proses Legenda / Hall of Fame dari Supabase
      if (legendsRes.status === 'fulfilled' && Array.isArray(legendsRes.value.data)) {
        legendsRes.value.data
          .filter((l: Record<string, any>) => {
            const name = String(l.name || l.full_name || '').toLowerCase();
            const club = String(l.club_name || l.club || '').toLowerCase();
            return name.includes(lowerQuery) || club.includes(lowerQuery);
          })
          .slice(0, 3)
          .forEach((l: Record<string, any>) => {
            const legendName = l.name || l.full_name || 'Legenda Liga 1';
            const legendSlug = l.slug || String(l.id || toSlug(legendName));
            pushUnique({
              id: `legend-${legendSlug}`,
              category: 'LEGENDA',
              title: legendName,
              subtitle: `${l.club_name || l.club || 'Hall of Fame'}${
                l.era ? ` • Era ${l.era}` : ''
              }`,
              href: `/pemain/legend/${encodeURIComponent(legendSlug)}`,
              image: l.photo || l.photo_url || l.image || '',
            });
          });
      }

      // 3. Fallback ke data lokal (lib/players & lib/mock-data) jika tabel Supabase kosong/terbatas
      try {
        const [playersMod, mockMod] = await Promise.all([
          import('@/lib/players').catch(() => null),
          import('@/lib/mock-data').catch(() => null),
        ]);

        const localSources = [
          ...(playersMod ? Object.values(playersMod) : []),
          ...(mockMod ? Object.values(mockMod) : []),
        ];

        localSources.forEach((exportedVal) => {
          if (!Array.isArray(exportedVal)) return;
          exportedVal.forEach((item: any) => {
            if (!item || typeof item !== 'object') return;
            const rawName = String(item.name || item.club_name || '').trim();
            if (!rawName) return;

            const searchable = `${rawName} ${item.club_name || item.club || ''} ${
              item.city || ''
            } ${item.position || ''}`.toLowerCase();

            if (!searchable.includes(lowerQuery)) return;

            // Deteksi apakah item merupakan Klub atau Pemain/Legenda
            if (item.stadium || item.founded || (item.city && !item.position)) {
              const slug = item.slug || toSlug(rawName);
              pushUnique({
                id: `club-${slug}`,
                category: 'KLUB',
                title: rawName,
                subtitle: item.city ? `Kota ${item.city} • Profil Klub` : 'Profil Klub',
                href: `/klub/${encodeURIComponent(slug)}`,
                image: item.logo || item.logo_url || '',
              });
            } else if (item.is_legend || item.era) {
              const slug = item.slug || String(item.id || toSlug(rawName));
              pushUnique({
                id: `legend-${slug}`,
                category: 'LEGENDA',
                title: rawName,
                subtitle: `${item.club_name || item.club || 'Legenda'}${
                  item.era ? ` • Era ${item.era}` : ''
                }`,
                href: `/pemain/legend/${encodeURIComponent(slug)}`,
                image: item.photo || item.photo_url || item.image || '',
              });
            } else if (item.position || item.club_name || item.club) {
              const slug = item.slug || String(item.id || toSlug(rawName));
              pushUnique({
                id: `player-${slug}`,
                category: 'PEMAIN',
                title: rawName,
                subtitle: `${item.club_name || item.club || 'BRI Liga 1'} • ${
                  item.position || 'Pemain'
                }`,
                href: `/pemain/${encodeURIComponent(slug)}`,
                image: item.photo || item.photo_url || item.image || '',
              });
            }
          });
        });
      } catch {
        // Abaikan jika modul lokal tidak tersedia
      }

      // 4. Proses Jersey dari Supabase
      if (jerseysRes.status === 'fulfilled' && Array.isArray(jerseysRes.value.data)) {
        jerseysRes.value.data
          .filter((j: Record<string, any>) => {
            const club = String(j.club_name || j.club || '').toLowerCase();
            const season = String(j.season || '').toLowerCase();
            const apparel = String(j.apparel || '').toLowerCase();
            const kitType = String(j.kit_type || '').toLowerCase();
            return (
              club.includes(lowerQuery) ||
              season.includes(lowerQuery) ||
              apparel.includes(lowerQuery) ||
              kitType.includes(lowerQuery)
            );
          })
          .slice(0, 3)
          .forEach((j: Record<string, any>) => {
            pushUnique({
              id: `jersey-${j.id}`,
              category: 'JERSEY',
              title: `${j.club_name} (${j.kit_type || 'Home'} ${j.season})`,
              subtitle: `Apparel: ${j.apparel || '-'}`,
              href: `/jersey/${encodeURIComponent(String(j.id))}`,
              image: j.image_url || '',
            });
          });
      }

      setResults(combined.slice(0, 12));
      setActiveIndex(0);
      setIsSearching(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = segments.map((seg, idx) => {
    const href = '/' + segments.slice(0, idx + 1).join('/');
    const resolvedHref = href === '/pemain/legend' ? '/pemain' : href;

    return {
      label: formatSlugLabel(seg),
      href: resolvedHref,
      isLast: idx === segments.length - 1,
    };
  });

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0F19]/85 backdrop-blur-2xl border-b border-white/[0.08] shadow-xl shadow-black/25">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/65 to-transparent pointer-events-none"
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* ==================== 1. LOGO BRAND ==================== */}
          <Link href="/" className="group flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#1A2236] to-[#0F1420] border border-cyan-400/30 group-hover:border-cyan-400/60 p-1.5 flex items-center justify-center shrink-0 overflow-hidden shadow-md shadow-cyan-500/10 transition-colors duration-300">
              <img
                src="/logo.png"
                alt="Logo Arsip Digital"
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            <div className="leading-tight hidden sm:block">
              <p className="text-xs sm:text-sm font-black tracking-wide bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
                ARSIP DIGITAL
              </p>
              <p className="inline-flex items-center gap-1.5 text-[9px] font-extrabold text-cyan-300/90 tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                BRI LIGA 1
              </p>
            </div>
          </Link>

          {/* ==================== 2. MENU NAVIGASI DESKTOP ==================== */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden xl:flex items-center gap-1 bg-[#111726]/90 border border-white/[0.07] p-1 rounded-2xl shadow-inner"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.fullLabel}
                  className={`group relative flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/25 via-cyan-500/20 to-blue-600/15 border border-cyan-400/35 text-white shadow-sm shadow-cyan-500/15'
                      : 'border border-transparent text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      isActive
                        ? 'text-cyan-300'
                        : 'text-slate-400 group-hover:text-cyan-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* ==================== 3. PENCARIAN, STATUS DB & TOMBOL MOBILE ==================== */}
          <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end">
            <div
              ref={searchContainerRef}
              className="relative w-full max-w-[240px] sm:max-w-none sm:w-64 lg:w-72 group"
            >
              <Search className="w-3.5 h-3.5 text-cyan-400/80 group-focus-within:text-cyan-300 transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' && results.length > 0) {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev + 1) % results.length);
                  } else if (e.key === 'ArrowUp' && results.length > 0) {
                    e.preventDefault();
                    setActiveIndex(
                      (prev) => (prev - 1 + results.length) % results.length
                    );
                  } else if (e.key === 'Enter' && results.length > 0) {
                    const chosen = results[activeIndex] || results[0];
                    setIsDropdownOpen(false);
                    setQuery('');
                    router.push(chosen.href);
                  }
                }}
                placeholder="Cari pemain, klub, musim..."
                className="w-full bg-gradient-to-b from-[#1A2234] to-[#131826] border border-white/[0.08] hover:border-cyan-400/40 focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/15 rounded-xl pl-8 pr-14 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none transition-all shadow-inner"
              />

              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setResults([]);
                    setActiveIndex(0);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md bg-white/[0.05] hover:bg-white/[0.12] flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-block absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-extrabold text-cyan-300 bg-[#0B0F19]/90 border border-cyan-400/25 px-1.5 py-0.5 rounded-md">
                  Ctrl K
                </kbd>
              )}

              {/* Dropdown Hasil Pencarian */}
              {isDropdownOpen && query.trim().length >= 2 && (
                <div className="absolute right-0 mt-2.5 w-[calc(100vw-2rem)] sm:w-[420px] bg-gradient-to-b from-[#1D2436]/98 to-[#121724]/98 backdrop-blur-2xl border border-cyan-400/25 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden z-50">
                  <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-400/85 via-blue-500/50 to-transparent" />

                  <div className="px-4 py-2.5 border-b border-white/[0.07] bg-[#0B0F19]/75 flex items-center justify-between text-[10px] font-extrabold text-cyan-300/90 uppercase tracking-wider">
                    <span>Hasil Pencarian Arsip</span>
                    {isSearching ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                    ) : (
                      results.length > 0 && (
                        <span className="text-slate-400 font-bold normal-case">
                          {results.length} ditemukan
                        </span>
                      )
                    )}
                  </div>

                  {!isSearching && results.length === 0 ? (
                    <div className="p-7 text-center text-xs text-slate-400">
                      Tidak ditemukan hasil untuk{' '}
                      <span className="font-extrabold text-white">
                        &ldquo;{query}&rdquo;
                      </span>
                    </div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.05]">
                      {results.map((item, idx) => {
                        const isHighlighted = idx === activeIndex;
                        const badgeColor =
                          item.category === 'KLUB'
                            ? 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30'
                            : item.category === 'LEGENDA'
                            ? 'text-amber-300 bg-amber-500/15 border-amber-400/30'
                            : item.category === 'JERSEY'
                            ? 'text-purple-300 bg-purple-500/15 border-purple-400/30'
                            : item.category === 'MUSIM'
                            ? 'text-blue-300 bg-blue-500/15 border-blue-400/30'
                            : 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30';

                        return (
                          <Link
                            key={item.id}
                            href={item.href}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => {
                              setIsDropdownOpen(false);
                              setQuery('');
                            }}
                            className={`group flex items-center justify-between gap-3 px-4 py-3 transition-all duration-200 ${
                              isHighlighted
                                ? 'bg-gradient-to-r from-[#182238] to-[#121827]'
                                : 'hover:bg-[#161D2F]/80'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-9 h-9 rounded-xl bg-gradient-to-b from-[#141A29] to-[#0B0F19] border overflow-hidden flex items-center justify-center shrink-0 transition-colors ${
                                  isHighlighted
                                    ? 'border-cyan-400/45'
                                    : 'border-white/10 group-hover:border-cyan-400/40'
                                }`}
                              >
                                <SafeResultThumb
                                  image={item.image}
                                  category={item.category}
                                />
                              </div>

                              <div className="min-w-0">
                                <p
                                  className={`text-xs font-extrabold truncate transition-colors ${
                                    isHighlighted
                                      ? 'text-cyan-300'
                                      : 'text-white group-hover:text-cyan-300'
                                  }`}
                                >
                                  {item.title}
                                </p>
                                <p className="text-[10px] text-slate-400 truncate mt-0.5">
                                  {item.subtitle}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md border ${badgeColor}`}
                              >
                                {item.category}
                              </span>
                              <ArrowUpRight
                                className={`w-3.5 h-3.5 transition-all ${
                                  isHighlighted
                                    ? 'text-cyan-300 translate-x-0.5 -translate-y-0.5'
                                    : 'text-slate-500 group-hover:text-cyan-300'
                                }`}
                              />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Badge Status Database (Desktop & Tablet) */}
            <Link
              href="/tentang"
              title="Arsip Musim 2017 – 2025/26"
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111726]/90 border border-cyan-400/20 hover:border-cyan-400/45 transition-all shrink-0"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="text-[11px] font-extrabold text-cyan-300">
                DB Aktif
              </span>
              <span className="text-[10px] font-mono font-bold text-slate-400 bg-[#0B0F19] border border-white/[0.08] px-1.5 py-0.2 rounded">
                v1.0
              </span>
            </Link>

            {/* Tombol Hamburger Mobile / Tablet (< xl) */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={isMobileMenuOpen}
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#151C2E] border border-white/[0.08] hover:border-cyan-400/40 text-slate-200 hover:text-cyan-300 transition-colors shrink-0 cursor-pointer"
            >
              {isMobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ==================== BREADCRUMB KHUSUS HALAMAN DETAIL ==================== */}
      {segments.length > 1 && (
        <div className="border-t border-white/[0.05] bg-[#090D16]/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center flex-wrap gap-1.5 text-[11px]"
            >
              <Link
                href="/"
                className="font-semibold text-slate-400 hover:text-cyan-300 transition-colors"
              >
                Beranda
              </Link>

              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb.href}-${idx}`}>
                  <ChevronRight className="w-3 h-3 text-slate-500/70 shrink-0" />
                  {crumb.isLast ? (
                    <span className="font-extrabold text-cyan-300 truncate max-w-[220px] sm:max-w-md">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="font-semibold text-slate-400 hover:text-cyan-300 transition-colors truncate max-w-[160px]"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* ==================== DRAWER NAVIGASI MOBILE / TABLET ==================== */}
      {isMobileMenuOpen && (
        <div className="xl:hidden border-t border-white/[0.08] bg-[#0D121E]/98 backdrop-blur-2xl px-4 sm:px-6 py-4 space-y-3 shadow-2xl">
          <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/20 via-cyan-500/15 to-transparent border border-cyan-400/30 text-white'
                      : 'border border-white/[0.04] bg-[#131929]/60 text-slate-300 hover:text-white hover:border-white/[0.1]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.fullLabel}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/tentang"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#131A2B] border border-cyan-400/20 text-xs"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-extrabold text-cyan-300">Database Aktif</span>
              <span className="text-slate-400">&bull; Musim 2017 – 2025/26</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-slate-300 bg-[#0B0F19] px-2 py-0.5 rounded border border-white/[0.08]">
              <Database className="w-3 h-3 text-cyan-400" />
              v1.0
            </span>
          </Link>
        </div>
      )}
    </header>
  );
}

export default Topbar;  