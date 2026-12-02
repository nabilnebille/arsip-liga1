export interface Player {
  id: string;               // ID unik pemain (teks)
  slug: string;             // URL unik pemain, misal: "sonny-stevens"
  name: string;             // Nama lengkap pemain (teks)
  club_name: string;        // Nama klub saat ini (teks)
  position: string;         // Posisi (Kiper, Bek Tengah, dll)
  age: number;              // Usia pemain (harus angka)
  nationality: string;      // Kewarganegaraan (teks)
  nationality_flag: string; // Emoji bendera negara (teks)
  market_value: string;     // Nilai pasar (teks, misal: "Rp 4.78 Miliar")
  photo: string;            // Link URL foto pemain (teks)
  matches: number;          // Jumlah main (angka)
  goals: number;            // Jumlah gol (angka)
  assists: number;          // Jumlah umpan gol (angka)
  number: string;           // Nomor punggung (teks)
  preferred_foot: string;   // Kaki dominan (Kanan / Kiri / Kedua Kaki)
  height: string;           // Tinggi badan (teks, misal: "194 cm")
  club_history: string[];   // Daftar riwayat klub (kumpulan teks / Array)
}