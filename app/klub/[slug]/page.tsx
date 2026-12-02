import { Suspense } from 'react';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  Shield,
  MapPin,
  Calendar,
  Info,
  Bookmark,
  Trophy,
  Users,
  Shirt,
  ArrowUpRight,
  Loader2,
  Crown,
} from 'lucide-react';
import ClubDetailLogo from '@/components/ClubDetailLogo';
import ClubChampionHighlights, {
  ChampionHighlightBox,
} from '@/components/ClubChampionHighlights';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const CLUB_CHAMPION_STORIES: Record<
  string,
  {
    leagueTitle: string;
    leagueStory: string;
    leagueFactors: string[];
    cupTitle: string;
    cupStory: string;
    cupFactors: string[];
  }
> = {
  'arema-fc': {
    leagueTitle: 'Kejayaan Galatama 1992/93 & ISL 2009/2010',
    leagueStory:
      'Arema FC merajai Indonesia Super League 2009/2010 berkat perpaduan harmonis generasi emas binaan Malang seperti Kurnia Meiga, Ahmad Bustomi, dan Dendi Santoso dengan ketajaman duo penyerang Noh Alam Shah serta Roman Chmelo di bawah racikan taktik pelatih Robert Rene Alberts.',
    leagueFactors: [
      'Generasi emas akademi Malang (Kurnia Meiga & Ahmad Bustomi)',
      'Duet tajam Noh Alam Shah & Roman Chmelo di lini depan',
      'Konsistensi poin kandang di Stadion Kanjuruhan',
      'Organisasi permainan menyerang racikan Robert Rene Alberts',
    ],
    cupTitle: 'Raja Turnamen: 4x Juara Piala Presiden & Piala Indonesia',
    cupStory:
      'Mentalitas laga gugur yang tangguh dan kedalaman skuad merata menjadikan Singo Edan pengoleksi gelar Piala Presiden terbanyak (2017, 2019, 2022, dan 2024), termasuk kemenangan dramatis lewat adu penalti melawan Borneo FC pada final Piala Presiden 2024.',
    cupFactors: [
      'Mentalitas baja pada fase gugur & adu penalti',
      'Ketenangan kiper Lucas Frigeri pada final Piala Presiden 2024',
      'Transisi serangan balik cepat di laga-laga krusial',
      'Dukungan penuh Aremania & Aremanita di partai puncak',
    ],
  },
  'persib-bandung': {
    leagueTitle: 'Back-to-Back Juara Liga 1 (2023/2024 & 2024/2025)',
    leagueStory:
      'Persib Bandung mendominasi Liga 1 dua musim beruntun lewat kokohnya duet bek Nick Kuipers dan Gustavo Franca, kontrol lini tengah Marc Klok serta Tyronne del Pino, dan ketajaman David da Silva bersama Ciro Alves di bawah arahan Bojan Hodak.',
    leagueFactors: [
      'Taktik pragmatis & disiplin transisi racikan Bojan Hodak',
      'Duet mematikan David da Silva dan Ciro Alves',
      'Pertahanan terkokoh dengan rekor kebobolan minim',
      'Kedalaman bangku cadangan di putaran kedua musim',
    ],
    cupTitle: 'Tradisi Trofi Nasional Maung Bandung',
    cupStory:
      'Keberhasilan Persib menjuarai turnamen nasional ditopang oleh kolektivitas skuad inti dan pemain muda binaan Diklat Persib yang tampil penuh determinasi pada laga-laga penentuan.',
    cupFactors: [
      'Kolektivitas lini tengah & bola mati akurat',
      'Kontribusi merata pemain lokal dan asing',
      'Atmosfer kandang penuh tekanan bagi lawan',
      'Konsistensi performa sepanjang fase grup hingga final',
    ],
  },
  'persija-jakarta': {
    leagueTitle: 'Treble Domestik & Juara Liga 1 2018',
    leagueStory:
      'Persija Jakarta mengakhiri penantian gelar liga selama 17 tahun pada musim 2018 berkat disiplin lini belakang yang dikawal Andritany Ardhiyasa, kepemimpinan Ismed Sofyan, serta 28 gol Marko Simic di bawah asuhan Stefano Cugurra.',
    leagueFactors: [
      'Ketajaman Marko Simic (28 gol di semua ajang 2018)',
      'Sapu bersih kemenangan krusial di akhir musim',
      'Soliditas kiper Andritany Ardhiyasa & bek Jaimerson',
      'Dukungan masif The Jakmania di Stadion Utama GBK',
    ],
    cupTitle: 'Juara Piala Presiden 2018 & Piala Menpora 2021',
    cupStory:
      'Macan Kemayoran memadukan pemain senior berpengalaman dengan talenta muda bertenaga untuk mengamankan trofi Piala Presiden 2018 dan Piala Menpora 2021 melawan rival-rival terkuat.',
    cupFactors: [
      'Efektivitas serangan sayap Riko Simanjuntak',
      'Disiplin bertahan dalam sistem knock-out',
      'Performa gemilang pemain muda di Piala Menpora 2021',
      'Kematangan taktik menghadapi partai derbi',
    ],
  },
  'bali-united': {
    leagueTitle: 'Era Emas Back-to-Back Liga 1 (2019 & 2021/2022)',
    leagueStory:
      'Bali United menjadi klub pertama yang mempertahankan gelar Liga 1 secara beruntun berkat organisasi pertahanan rapat bersama Willian Pacheco, visi umpan Fadil Sausu dan Brwa Nouri, serta ketajaman Ilija Spasojevic.',
    leagueFactors: [
      'Stabilitas skuad & manajemen klub modern',
      'Duet gelandang pengatur tempo Fadil Sausu & Brwa Nouri',
      'Penyelesaian akhir klinis Ilija Spasojevic & Stefano Lilipaly',
      'Rekor tangguh di Stadion Kapten I Wayan Dipta',
    ],
    cupTitle: 'Konsistensi Papan Atas & Turnamen Nasional',
    cupStory:
      'Keseimbangan antarlini dan rotasi pemain yang terjaga membuat Serdadu Tridatu selalu menjadi penantang serius di setiap turnamen pramusim maupun kejuaraan domestik.',
    cupFactors: [
      'Kedalaman skuad merata di setiap posisi',
      'Kecepatan transisi serangan balik sisi sayap',
      'Pengalaman bertanding di level kompetisi Asia',
      'Kekompakan tim di bawah Stefano Cugurra',
    ],
  },
  'psm-makassar': {
    leagueTitle: 'Mengakhiri Puasa Gelar 23 Tahun di Liga 1 2022/2023',
    leagueStory:
      'PSM Makassar merajai Liga 1 2022/2023 lewat filosofi high-pressing agresif racikan Bernardo Tavares, kreativitas kapten Wiljan Pluim, serta determinasi pemain muda seperti Yakob Sayuri dan Ramadhan Sananta.',
    leagueFactors: [
      'Taktik pressing berintensitas tinggi Bernardo Tavares',
      'Kepemimpinan & visi bermain Wiljan Pluim',
      'Ledakan gol penyerang lokal Ramadhan Sananta & Yakob Sayuri',
      'Mentalitas pantang menyerah khas Ewako di laga tandang',
    ],
    cupTitle: 'Juara Piala Indonesia 2018/2019',
    cupStory:
      'Juku Eja menundukkan Persija Jakarta pada final dua leg Piala Indonesia 2018/2019 berkat kemenangan meyakinkan 2-0 di Stadion Andi Mattalatta.',
    cupFactors: [
      'Dominasi penuh saat tampil di kandang sendiri',
      'Eksekusi bola mati mematikan',
      'Ketenangan menjaga keunggulan agregat di partai final',
      'Soliditas lini pertahanan sepanjang turnamen',
    ],
  },
};

function parseListField(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function buildChampionHighlights(
  club: Record<string, any>,
  standingsChampionSeasons: string[],
  lastAchievement: string
): [ChampionHighlightBox, ChampionHighlightBox] {
  const slugKey = String(club.slug || '').toLowerCase().trim();
  const preset = CLUB_CHAMPION_STORIES[slugKey];

  const clubLeagueTitles = parseListField(
    club.league_titles || club.league_champions || club.liga_titles
  );
  const mergedLeagueSeasons = Array.from(
    new Set([...clubLeagueTitles, ...standingsChampionSeasons])
  );

  const clubCupTitles = parseListField(
    club.cup_titles || club.domestic_cups || club.tournament_titles || club.achievements
  );
  if (
    clubCupTitles.length === 0 &&
    lastAchievement &&
    lastAchievement !== '-' &&
    !mergedLeagueSeasons.some((s) => lastAchievement.toLowerCase().includes(s.toLowerCase()))
  ) {
    clubCupTitles.push(lastAchievement);
  }

  const leagueBox: ChampionHighlightBox = {
    id: 'league-highlight',
    badge: 'SOROTAN JUARA LIGA',
    title: club.league_highlight_title || 'Juara Kasta Tertinggi Indonesia',
    countLabel:
      mergedLeagueSeasons.length > 0 ? `${mergedLeagueSeasons.length} Gelar` : 'Arsip Liga',
    seasons: mergedLeagueSeasons,
    description:
      club.league_highlight_desc ||
      `Catatan kejayaan ${club.name} saat merajai kompetisi liga kasta tertinggi tanah air.`,
    storyTitle:
      club.league_story_title ||
      preset?.leagueTitle ||
      `Perjalanan Juara Liga ${club.name}`,
    storySummary:
      club.league_champion_story ||
      preset?.leagueStory ||
      `${club.name} menunjukkan konsistensi tinggi sepanjang musim kompetisi berkat perpaduan taktik pelatih yang solid, pertahanan disiplin, efektivitas lini depan, serta dukungan penuh suporter setia di ${club.stadium || 'stadion kandang'}.`,
    keyFactors: preset?.leagueFactors || [
      'Konsistensi perolehan poin kandang dan tandang',
      'Soliditas organisasi lini pertahanan dan tengah',
      'Efektivitas penyelesaian akhir di laga-laga penentuan',
      `Dukungan penuh ${club.supporter || 'suporter'} sepanjang musim`,
    ],
    accent: 'gold',
  };

  const cupBox: ChampionHighlightBox = {
    id: 'cup-highlight',
    badge: 'SOROTAN PIALA & TURNAMEN',
    title: club.cup_highlight_title || 'Juara Piala & Turnamen Nasional',
    countLabel:
      clubCupTitles.length > 0 ? `${clubCupTitles.length} Gelar` : 'Arsip Piala',
    seasons: clubCupTitles,
    description:
      club.cup_highlight_desc ||
      `Koleksi trofi turnamen nasional dan piala domestik yang diraih ${club.name}.`,
    storyTitle:
      club.cup_story_title ||
      preset?.cupTitle ||
      `Kejayaan Turnamen Nasional ${club.name}`,
    storySummary:
      club.cup_champion_story ||
      preset?.cupStory ||
      `Dalam turnamen sistem gugur nasional, ${club.name} tampil tangguh melalui kesiapan fisik, kedalaman skuad yang merata, serta ketenangan mental menghadapi tekanan di partai semifinal hingga final.`,
    keyFactors: preset?.cupFactors || [
      'Mentalitas tangguh dalam format sistem gugur (knock-out)',
      'Kedalaman rotasi pemain sepanjang jadwal padat turnamen',
      'Ketenangan eksekusi pada momen krusial partai puncak',
      'Disiplin taktik meredam serangan lawan',
    ],
    accent: 'blue',
  };

  return [leagueBox, cupBox];
}

async function ClubDetailContent({ slug }: { slug: string }) {
  await connection();

  const decodedSlug = decodeURIComponent(slug);

  let { data: club } = await supabase
    .from('clubs')
    .select('*')
    .eq('slug', decodedSlug)
    .maybeSingle();

  if (!club) {
    const { data: clubById } = await supabase
      .from('clubs')
      .select('*')
      .eq('id', decodedSlug)
      .maybeSingle();
    club = clubById;
  }

  if (!club) {
    notFound();
  }

  const clubName: string = club.name || 'Klub Liga 1';
  const clubCode: string =
    club.short_name ||
    club.code ||
    club.abbr ||
    clubName.slice(0, 3).toUpperCase();
  const clubLogo: string =
    club.logo ||
    club.logo_url ||
    club.club_logo ||
    club.image_url ||
    club.badge_url ||
    '';

  const city: string = club.city || '-';
  const stadium: string = club.stadium || '-';
  const foundedYear: string = String(
    club.founded_year || club.founded || club.established || '-'
  );
  const nickname: string = club.nickname || club.julukan || '-';
  const supporter: string = club.supporter || club.supporters || '-';
  const identityColors: string =
    club.primary_color || club.identity_colors || club.colors || club.color || '-';
  const lastAchievement: string =
    club.last_achievement ||
    club.latest_achievement ||
    club.recent_achievement ||
    club.achievement ||
    '-';

  const legendaryPlayers = parseListField(
    club.legendary_players || club.legends || club.club_legends
  );

  const rawHistory: string =
    club.description ||
    club.history ||
    club.profile ||
    `${clubName} merupakan salah satu klub peserta kompetisi sepak bola kasta tertinggi Indonesia.`;

  const historyParagraphs = rawHistory
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const [championStandingsRes, squadRes, jerseysRes] = await Promise.all([
    supabase
      .from('standings')
      .select('season, position')
      .ilike('club_name', clubName)
      .eq('position', 1)
      .order('season', { ascending: true }),
    supabase
      .from('players')
      .select('id, slug, name, position, jersey_number, goals')
      .ilike('club_name', clubName)
      .order('goals', { ascending: false })
      .limit(6),
    supabase
      .from('jerseys')
      .select('id, season, kit_type, apparel, color')
      .ilike('club_name', clubName)
      .order('season', { ascending: false })
      .limit(4),
  ]);

  const standingsChampionSeasons = (championStandingsRes.data || [])
    .map((s: Record<string, any>) => (s.season ? `Liga 1 ${s.season}` : ''))
    .filter(Boolean);

  const [highlightBoxOne, highlightBoxTwo] = buildChampionHighlights(
    club,
    standingsChampionSeasons,
    lastAchievement
  );

  const squadList = squadRes.data || [];
  const jerseyList = jerseysRes.data || [];

  const specs = [
    { label: 'Kota Asal', value: city },
    { label: 'Stadion Kandang', value: stadium },
    { label: 'Tahun Berdiri', value: foundedYear },
    { label: 'Julukan', value: nickname },
    { label: 'Supporter', value: supporter },
    { label: 'Warna Identitas', value: identityColors },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* TOMBOL KEMBALI & BADGE ARSIP */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/klub"
          className="inline-flex items-center gap-2 bg-gradient-to-b from-[#1D2436] to-[#161B28] hover:border-cyan-400/45 border border-white/[0.08] px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all group shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400 group-hover:-translate-x-0.5 transition-transform" />
          <span>Kembali ke Daftar Klub</span>
        </Link>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-cyan-300 bg-[#0F1420]/90 border border-cyan-400/30 px-3 py-1 rounded-full shadow-sm shadow-cyan-500/10">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          BRI Liga 1 Club Archive
        </span>
      </div>

      {/* ==================== 1. HEADER BANNER KLUB ==================== */}
      <div className="bg-gradient-to-br from-[#1E263B] via-[#1A1F2E] to-[#121726] rounded-3xl border border-white/[0.08] p-6 md:p-8 relative overflow-hidden shadow-xl shadow-black/25">
        {/* Garis Aksentuasi Atas */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/75 via-emerald-400/45 to-transparent pointer-events-none" />

        {/* Ambient Glow Effects */}
        <div className="absolute -right-14 -top-14 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center gap-6 relative z-10">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-b from-[#141A29] to-[#0B0F19] border border-cyan-400/25 p-3.5 flex items-center justify-center shrink-0 shadow-xl">
            <ClubDetailLogo
              logo={clubLogo}
              code={clubCode}
              name={clubName}
            />
          </div>

          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-black text-cyan-300 bg-[#0F1420]/90 border border-cyan-400/30 px-3 py-1 rounded-lg tracking-wider shadow-sm">
                {clubCode}
              </span>
              <span
                className={`text-[11px] font-extrabold px-3 py-1 rounded-lg border ${
                  club.is_active === false
                    ? 'text-amber-300 bg-amber-500/15 border-amber-400/30'
                    : 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30'
                }`}
              >
                {club.is_active === false ? 'Alumni Liga 1' : 'Kontestan Liga 1'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
              {clubName.toUpperCase()}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 pt-0.5">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                <span>{stadium}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>{city}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {foundedYear !== '-' ? `Berdiri Tahun ${foundedYear}` : '-'}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== 2. PROFIL SEJARAH & SPESIFIKASI KLUB ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 md:p-7 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/75 via-cyan-400/50 to-transparent pointer-events-none" />

          <div className="flex items-center gap-2.5 pb-3.5 border-b border-white/[0.07]">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
              <Info className="w-4 h-4 text-cyan-400" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Profil &amp; Sejarah Klub
            </h2>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-slate-300/90 leading-relaxed">
            {historyParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 md:p-7 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400/75 via-amber-400/45 to-transparent pointer-events-none" />

          <div className="flex items-center gap-2.5 pb-3.5 border-b border-white/[0.07]">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4 text-cyan-400" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Spesifikasi Klub
            </h2>
          </div>

          <div className="divide-y divide-white/[0.06] text-xs">
            {specs.map((item) => (
              <div
                key={item.label}
                className="py-3 first:pt-1 flex items-center justify-between gap-4"
              >
                <span className="text-slate-300/80 font-medium shrink-0">
                  {item.label}
                </span>
                <span className="font-extrabold text-white text-right">
                  {item.value}
                </span>
              </div>
            ))}

            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-slate-300/80 font-medium shrink-0 inline-flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                Prestasi Terakhir
              </span>
              <span className="font-extrabold text-amber-300 bg-amber-500/10 border border-amber-400/25 px-2.5 py-1 rounded-lg text-right">
                {lastAchievement}
              </span>
            </div>

            <div className="pt-3.5 space-y-2.5">
              <span className="text-slate-300/80 font-semibold flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                Pemain Legendaris
              </span>

              {legendaryPlayers.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {legendaryPlayers.map((legend) => (
                    <span
                      key={legend}
                      className="bg-gradient-to-b from-[#151C2E] to-[#0F1420] border border-amber-400/20 hover:border-amber-400/45 text-slate-200 hover:text-amber-300 text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                    >
                      {legend}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-textSecondary italic">
                  Belum ada daftar pemain legendaris terdata.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== 3. DUA KOTAK HIGHLIGHT JUARA INTERAKTIF ==================== */}
      <ClubChampionHighlights
        clubSlug={club.slug || decodedSlug}
        clubName={clubName}
        clubCode={clubCode}
        clubLogo={clubLogo}
        boxes={[highlightBoxOne, highlightBoxTwo]}
      />

      {/* ==================== 4. SKUAD & ARSIP JERSEY TERKAIT ==================== */}
      {(squadList.length > 0 || jerseyList.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {squadList.length > 0 && (
            <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/75 via-teal-400/35 to-transparent pointer-events-none" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <h3 className="text-sm font-extrabold text-white">
                    Pemain Kunci Terdaftar
                  </h3>
                </div>
                <Link
                  href="/pemain"
                  className="text-xs font-bold text-emerald-400/90 hover:text-emerald-300 transition inline-flex items-center gap-1"
                >
                  <span>Semua Pemain</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {squadList.map((player: Record<string, any>) => (
                  <Link
                    key={player.id}
                    href={`/pemain/${player.slug || player.id}`}
                    className="group flex items-center justify-between gap-2 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-emerald-400/40 border border-white/[0.05] rounded-xl px-3.5 py-2.5 transition-all"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-white truncate group-hover:text-emerald-300 transition">
                        {player.name}
                      </p>
                      <p className="text-[10px] text-textSecondary truncate">
                        {player.position || 'Pemain'}
                        {player.jersey_number ? ` • #${player.jersey_number}` : ''}
                      </p>
                    </div>
                    <span className="text-[11px] font-black text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5 rounded-md shrink-0">
                      {Number(player.goals || 0)} Gol
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {jerseyList.length > 0 && (
            <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] rounded-3xl border border-white/[0.07] p-6 space-y-4 relative overflow-hidden shadow-lg shadow-black/20">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/75 via-cyan-400/40 to-transparent pointer-events-none" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center">
                    <Shirt className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <h3 className="text-sm font-extrabold text-white">
                    Arsip Kostum Klub
                  </h3>
                </div>
                <Link
                  href="/jersey"
                  className="text-xs font-bold text-cyan-400/90 hover:text-cyan-300 transition inline-flex items-center gap-1"
                >
                  <span>Galeri Jersey</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {jerseyList.map((kit: Record<string, any>) => (
                  <Link
                    key={kit.id}
                    href={`/jersey/${encodeURIComponent(kit.id)}`}
                    className="group flex items-center justify-between gap-2 bg-[#0F1420]/90 hover:bg-gradient-to-r hover:from-[#161F33] hover:to-[#0F1420] hover:border-cyan-400/40 border border-white/[0.05] rounded-xl px-3.5 py-2.5 transition-all"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-white uppercase group-hover:text-cyan-300 transition">
                        {kit.kit_type || 'Home'} • {kit.season}
                      </p>
                      <p className="text-[10px] text-textSecondary truncate">
                        {kit.apparel || '-'} &bull; {kit.color || '-'}
                      </p>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-textSecondary group-hover:text-cyan-300 shrink-0 transition" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default async function ClubDetailPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="bg-gradient-to-b from-[#1D2436] to-[#171C2A] border border-white/[0.07] rounded-3xl flex flex-col items-center justify-center h-64 text-textSecondary gap-3 shadow-lg shadow-black/20">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="text-xs font-semibold text-slate-300">
            Memuat profil dan sejarah klub...
          </p>
        </div>
      }
    >
      <ClubDetailContent slug={slug} />
    </Suspense>
  );
}