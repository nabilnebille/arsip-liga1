import { Player, Club } from '@/types';

export const MOCK_CLUBS: Club[] = [
  { id: 'persib', slug: 'persib-bandung', name: 'Persib Bandung', nickname: 'Maung Bandung', founded: 1933, city: 'Bandung', stadium: 'GBLA', capacity: 38000, logo: 'https://placehold.co/80x80/1e3a8a/ffffff?text=PERSIB', supportersGroup: 'Bobotoh', countData: 142 },
  { id: 'persija', slug: 'persija-jakarta', name: 'Persija Jakarta', nickname: 'Macan Kemayoran', founded: 1928, city: 'Jakarta', stadium: 'JIS', capacity: 82000, logo: 'https://placehold.co/80x80/c2410c/ffffff?text=PERSIJA', supportersGroup: 'The Jakmania', countData: 138 },
  { id: 'persebaya', slug: 'persebaya-surabaya', name: 'Persebaya Surabaya', nickname: 'Bajul Ijo', founded: 1927, city: 'Surabaya', stadium: 'Gelora Bung Tomo', capacity: 45000, logo: 'https://placehold.co/80x80/15803d/ffffff?text=PERSEBAYA', supportersGroup: 'Bonek', countData: 125 },
  { id: 'arema', slug: 'arema-fc', name: 'Arema FC', nickname: 'Singo Edan', founded: 1987, city: 'Malang', stadium: 'Kanjuruhan', capacity: 35000, logo: 'https://placehold.co/80x80/1d4ed8/ffffff?text=AREMA', supportersGroup: 'Aremania', countData: 118 },
  { id: 'psm', slug: 'psm-makassar', name: 'PSM Makassar', nickname: 'Juku Eja', founded: 1915, city: 'Makassar', stadium: 'BJ Habibie', capacity: 20000, logo: 'https://placehold.co/80x80/b91c1c/ffffff?text=PSM', supportersGroup: 'Red Gank', countData: 110 },
  { id: 'bali-utd', slug: 'bali-united', name: 'Bali United', nickname: 'Serdadu Tridatu', founded: 2015, city: 'Gianyar', stadium: 'Kapten I Wayan Dipta', capacity: 18000, logo: 'https://placehold.co/80x80/991b1b/ffffff?text=BALI', supportersGroup: 'Semeton Dewata', countData: 105 },
];

export const MOCK_PLAYER_DETAIL: Player = {
  id: 'p1',
  slug: 'david-da-silva',
  name: 'David da Silva',
  photo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&auto=format&fit=crop&q=80',
  clubId: 'persib',
  clubName: 'Persib Bandung',
  clubLogo: 'https://placehold.co/120x120/1e3a8a/ffffff?text=PERSIB',
  age: 34,
  nationality: 'Brasil',
  nationalityFlag: '🇧🇷',
  position: 'Penyerang Tengah',
  shirtNumber: 19,
  height: '185 cm',
  weight: '80 kg',
  preferredFoot: 'Kanan',
  marketValue: 'Rp 4.35 Miliar',
  marketValueNum: 4.35,
  marketValueGrowth: '+12.5%',
  contractEnd: '30 Jun 2026',
  joinedDate: '25 Des 2021',
  stats: {
    matches: 24,
    goals: 19,
    assists: 6,
  },
  traits: [
    { subject: 'Finishing', value: 96, fullMark: 100 },
    { subject: 'Kecepatan', value: 85, fullMark: 100 },
    { subject: 'Dribel', value: 82, fullMark: 100 },
    { subject: 'Umpan', value: 78, fullMark: 100 },
    { subject: 'Duel Udara', value: 91, fullMark: 100 },
    { subject: 'Stamina', value: 88, fullMark: 100 },
  ],
  careerHistory: [
    { year: '2020', value: 2.1, clubName: 'Persebaya', clubLogo: 'PER' },
    { year: '2021', value: 2.8, clubName: 'Terengganu FC', clubLogo: 'TFC' },
    { year: '2022', value: 3.5, clubName: 'Persib', clubLogo: 'PRB' },
    { year: '2023', value: 4.0, clubName: 'Persib', clubLogo: 'PRB' },
    { year: '2024', value: 4.8, clubName: 'Persib', clubLogo: 'PRB' },
    { year: '2025', value: 4.35, clubName: 'Persib', clubLogo: 'PRB' },
  ],
  shots: [
    { id: 's1', x: 75, y: 35, type: 'goal', shotType: 'Kaki Kanan', situation: 'Open Play', xg: 0.45 },
    { id: 's2', x: 82, y: 50, type: 'goal', shotType: 'Sundulan', situation: 'Umpan Silang', xg: 0.62 },
    { id: 's3', x: 68, y: 60, type: 'saved', shotType: 'Kaki Kanan', situation: 'Serangan Balik', xg: 0.28 },
    { id: 's4', x: 88, y: 40, type: 'on_target', shotType: 'Kaki Kiri', situation: 'Kemelut', xg: 0.35 },
    { id: 's5', x: 60, y: 25, type: 'saved', shotType: 'Kaki Kanan', situation: 'Jarak Jauh', xg: 0.08 },
    { id: 's6', x: 79, y: 55, type: 'goal', shotType: 'Penalti', situation: 'Bola Mati', xg: 0.79 },
  ]
};
