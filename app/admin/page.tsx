'use client';

import { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Lock,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  ShieldCheck,
  X,
  Image as ImageIcon,
  Upload,
} from 'lucide-react';

interface JerseyRecord {
  id: string | number;
  club_name: string;
  season: string;
  kit_type: string;
  apparel: string;
  sponsor: string;
  color: string;
  image_url: string;
  description: string;
}

const INITIAL_FORM = {
  club_name: '',
  season: '2025/2026',
  kit_type: 'Home',
  apparel: '',
  sponsor: '',
  color: '',
  image_url: '',
  description: '',
};

export default function AdminJerseyPage() {
  // State Autentikasi
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // State Data CRUD
  const [jerseys, setJerseys] = useState<JerseyRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // State Form & Upload Gambar
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State Notifikasi
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4500);
  };

  // Cek sesi login Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
      if (session) fetchJerseys();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchJerseys();
    });

    return () => subscription.unsubscribe();
  }, []);

  // READ: Ambil daftar jersey dari Supabase
  const fetchJerseys = async () => {
    setLoadingData(true);
    const { data, error } = await supabase
      .from('jerseys')
      .select('*')
      .order('season', { ascending: false });

    if (error) {
      showFeedback('error', `Gagal memuat data: ${error.message}`);
    } else if (data) {
      const normalized: JerseyRecord[] = data.map((row: Record<string, any>) => ({
        id: row.id,
        club_name: row.club_name || row.club || row.team_name || '',
        season: row.season || row.season_code || '',
        kit_type: row.kit_type || row.type || row.category || 'Home',
        apparel: row.apparel || row.brand || row.manufacturer || '',
        sponsor: row.sponsor || row.main_sponsor || '',
        color: row.color || row.primary_color || '',
        image_url: row.image_url || row.image || row.photo_url || '',
        description: row.description || row.notes || '',
      }));
      setJerseys(normalized);
    }
    setLoadingData(false);
  };

  // Login Kurator
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      showFeedback('error', 'Email atau kata sandi kurator tidak valid.');
    }
    setLoginLoading(false);
  };

  // Logout Kurator
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  // Buka Form Mode Tambah (Create)
  const openCreateForm = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setIsFormOpen(true);
  };

  // Buka Form Mode Ubah (Update)
  const openEditForm = (item: JerseyRecord) => {
    setEditingId(item.id);
    setFormData({
      club_name: item.club_name,
      season: item.season,
      kit_type: item.kit_type || 'Home',
      apparel: item.apparel,
      sponsor: item.sponsor,
      color: item.color,
      image_url: item.image_url,
      description: item.description,
    });
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // UPLOAD GAMBAR KE SUPABASE STORAGE
  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showFeedback('error', 'Format file harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showFeedback('error', 'Ukuran gambar maksimal 5 MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const fileExt = file.name.split('.').pop() || 'png';
      const cleanClubName = (formData.club_name || 'jersey')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-');
      const fileName = `${cleanClubName}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('jerseys')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from('jerseys')
        .getPublicUrl(fileName);

      setFormData((prev) => ({
        ...prev,
        image_url: publicUrlData.publicUrl,
      }));
      showFeedback('success', 'Foto jersey berhasil diunggah ke Supabase Storage.');
    } catch (err: any) {
      showFeedback('error', `Gagal mengunggah gambar: ${err.message}`);
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // CREATE & UPDATE: Simpan data ke Supabase
  const handleSaveJersey = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      club_name: formData.club_name.trim(),
      season: formData.season.trim(),
      kit_type: formData.kit_type,
      apparel: formData.apparel.trim() || '-',
      sponsor: formData.sponsor.trim() || '-',
      color: formData.color.trim() || '-',
      image_url: formData.image_url.trim(),
      description:
        formData.description.trim() ||
        `Kostum resmi ${formData.club_name} untuk kompetisi BRI Liga 1 musim ${formData.season}.`,
    };

    if (editingId !== null) {
      const { error } = await supabase
        .from('jerseys')
        .update(payload)
        .eq('id', editingId);

      if (error) {
        showFeedback('error', `Gagal memperbarui data: ${error.message}`);
      } else {
        showFeedback('success', `Arsip jersey ${payload.club_name} berhasil diperbarui.`);
        setIsFormOpen(false);
        setEditingId(null);
        fetchJerseys();
      }
    } else {
      const { error } = await supabase.from('jerseys').insert([payload]);

      if (error) {
        showFeedback('error', `Gagal menambahkan data: ${error.message}`);
      } else {
        showFeedback('success', `Arsip jersey ${payload.club_name} berhasil ditambahkan.`);
        setIsFormOpen(false);
        setFormData(INITIAL_FORM);
        fetchJerseys();
      }
    }
    setSubmitting(false);
  };

  // DELETE: Hapus data dari Supabase
  const handleDeleteJersey = async (item: JerseyRecord) => {
    const confirmed = window.confirm(
      `Hapus arsip jersey "${item.club_name} (${item.kit_type} - ${item.season})" secara permanen?`
    );
    if (!confirmed) return;

    const { error } = await supabase.from('jerseys').delete().eq('id', item.id);

    if (error) {
      showFeedback('error', `Gagal menghapus data: ${error.message}`);
    } else {
      showFeedback('success', `Arsip jersey ${item.club_name} telah dihapus.`);
      fetchJerseys();
    }
  };

  const filteredJerseys = jerseys.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      item.club_name.toLowerCase().includes(q) ||
      item.season.toLowerCase().includes(q) ||
      item.apparel.toLowerCase().includes(q) ||
      item.kit_type.toLowerCase().includes(q)
    );
  });

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-textSecondary gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-accentBlue" />
        <p className="text-xs font-semibold">Memeriksa otorisasi kurator...</p>
      </div>
    );
  }

  // TAMPILAN GERBANG LOGIN KURATOR
  if (!session) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 rounded-2xl bg-[#111827]/80 backdrop-blur-xl border border-white/10 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-accentBlue/10 border border-accentBlue/30 flex items-center justify-center mb-3">
            <Lock className="w-6 h-6 text-accentBlue" />
          </div>
          <h1 className="text-xl font-bold text-white">Ruang Kurator Arsip</h1>
          <p className="text-xs text-textSecondary mt-1">
            Masuk untuk mengelola basis data Arsip Digital BRI Liga 1
          </p>
        </div>

        {feedback && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{feedback.message}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-textSecondary mb-1.5">
              Email Kurator
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kurator@arsipliga1.id"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-textSecondary mb-1.5">
              Kata Sandi
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
            />
          </div>
          <button
            type="submit"
            disabled={loginLoading}
            className="w-full py-2.5 rounded-xl bg-accentBlue hover:bg-blue-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loginLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            Masuk ke Panel CRUD
          </button>
        </form>
      </div>
    );
  }

  // TAMPILAN DASHBOARD CRUD KURATOR
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Kurator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#111827]/75 backdrop-blur-xl border border-white/10">
        <div>
          <div className="flex items-center gap-2 text-accentBlue text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Mode Kurator • Manajemen CRUD</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Kurasi Arsip Jersey Liga 1</h1>
          <p className="text-xs text-textSecondary mt-1">
            Total <span className="text-white font-semibold">{jerseys.length}</span> koleksi jersey tersimpan di database Supabase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/jersey"
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white flex items-center gap-1.5 transition"
          >
            <span>Lihat Galeri Publik</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={openCreateForm}
            className="px-4 py-2 rounded-xl bg-accentBlue hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-lg shadow-blue-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Jersey Baru</span>
          </button>
          <button
            onClick={handleLogout}
            title="Keluar dari Mode Kurator"
            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifikasi Status Operasi */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* FORMULIR CREATE / UPDATE */}
      {isFormOpen && (
        <div className="p-6 rounded-2xl bg-[#111827]/90 backdrop-blur-xl border border-accentBlue/40 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
            <h2 className="text-base font-bold text-white">
              {editingId !== null ? 'Edit Data Arsip Jersey' : 'Tambah Koleksi Jersey Baru'}
            </h2>
            <button
              onClick={() => setIsFormOpen(false)}
              className="p-1.5 rounded-lg text-textSecondary hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveJersey} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-textSecondary mb-1">
                Nama Klub *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Persib Bandung"
                value={formData.club_name}
                onChange={(e) => setFormData({ ...formData, club_name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-textSecondary mb-1">
                  Musim *
                </label>
                <input
                  type="text"
                  required
                  placeholder="2025/2026"
                  value={formData.season}
                  onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-textSecondary mb-1">
                  Tipe Kostum *
                </label>
                <select
                  value={formData.kit_type}
                  onChange={(e) => setFormData({ ...formData, kit_type: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
                >
                  <option value="Home">Home</option>
                  <option value="Away">Away</option>
                  <option value="Third">Third</option>
                  <option value="Goalkeeper">Goalkeeper</option>
                  <option value="Special">Special Edition</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-textSecondary mb-1">
                Apparel / Brand
              </label>
              <input
                type="text"
                placeholder="Contoh: Sportama / Mills / Specs"
                value={formData.apparel}
                onChange={(e) => setFormData({ ...formData, apparel: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-textSecondary mb-1">
                  Sponsor Utama
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Indofood"
                  value={formData.sponsor}
                  onChange={(e) => setFormData({ ...formData, sponsor: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-textSecondary mb-1">
                  Warna Dominan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Biru / Putih"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
                />
              </div>
            </div>

            {/* BAGIAN UNGGAH FILE DARI LAPTOP + INPUT URL */}
            <div className="md:col-span-2 space-y-2.5">
              <label className="block text-xs font-medium text-textSecondary">
                Foto Jersey (Unggah dari Laptop atau Tempel URL)
              </label>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                {/* Input File Tersembunyi */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {/* Tombol Pilih & Unggah File */}
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-accentBlue/15 hover:bg-accentBlue/25 border border-dashed border-accentBlue/50 text-accentBlue text-xs font-semibold flex items-center justify-center gap-2 transition shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengunggah...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Pilih File dari Laptop</span>
                    </>
                  )}
                </button>

                {/* Input URL Otomatis Terisi setelah Upload / Manual */}
                <input
                  type="url"
                  placeholder="Atau tempel tautan gambar https://..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-white/10 text-xs text-white focus:outline-none focus:border-accentBlue"
                />

                {/* Pratinjau Thumbnail */}
                {formData.image_url && (
                  <div className="relative w-12 h-12 shrink-0">
                    <img
                      src={formData.image_url}
                      alt="Preview"
                      className="w-12 h-12 rounded-xl object-cover border border-white/15 bg-[#0B0F19]"
                    />
                    <button
                      type="button"
                      title="Hapus gambar"
                      onClick={() => setFormData({ ...formData, image_url: '' })}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center shadow"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-textSecondary/75">
                Format yang didukung: JPG, PNG, WebP (maksimal 5 MB). Tautan akan otomatis terisi setelah file diunggah.
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-textSecondary mb-1">
                Catatan Kuratorial / Deskripsi
              </label>
              <textarea
                rows={2}
                placeholder="Ceritakan filosofi desain atau sejarah singkat jersey ini..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-white focus:outline-none focus:border-accentBlue"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-textSecondary hover:text-white transition"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting || uploadingImage}
                className="px-5 py-2 rounded-xl bg-accentBlue hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 transition disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{editingId !== null ? 'Simpan Perubahan' : 'Simpan ke Arsip'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TABEL DAFTAR DATA (READ, EDIT TRIGGER, DELETE) */}
      <div className="rounded-2xl bg-[#111827]/75 backdrop-blur-xl border border-white/10 overflow-hidden">
        <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-textSecondary absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari klub, musim, tipe, atau apparel..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#0B0F19] border border-white/10 text-xs text-white focus:outline-none focus:border-accentBlue"
            />
          </div>
          <span className="text-xs text-textSecondary">
            Menampilkan {filteredJerseys.length} dari {jerseys.length} arsip
          </span>
        </div>

        {loadingData ? (
          <div className="flex items-center justify-center py-16 text-textSecondary gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-accentBlue" />
            <span className="text-xs">Mengambil data arsip...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-textSecondary bg-white/[0.02]">
                  <th className="py-3.5 px-4">Jersey</th>
                  <th className="py-3.5 px-4">Klub</th>
                  <th className="py-3.5 px-4">Musim</th>
                  <th className="py-3.5 px-4">Tipe</th>
                  <th className="py-3.5 px-4">Apparel & Sponsor</th>
                  <th className="py-3.5 px-4 text-right">Aksi CRUD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {filteredJerseys.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-textSecondary">
                      Belum ada data jersey yang sesuai pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredJerseys.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.03] transition">
                      <td className="py-3 px-4">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.club_name}
                            className="w-10 h-10 rounded-lg object-cover border border-white/10 bg-[#0B0F19]"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-[#0B0F19] border border-white/10 flex items-center justify-center text-textSecondary">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-semibold text-white">{item.club_name}</td>
                      <td className="py-3 px-4 text-textSecondary">{item.season}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-accentBlue/15 text-accentBlue border border-accentBlue/25">
                          {item.kit_type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-textSecondary">
                        <div className="text-white">{item.apparel}</div>
                        <div className="text-[11px] opacity-75">{item.sponsor}</div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditForm(item)}
                            title="Edit Jersey"
                            className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-300 transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteJersey(item)}
                            title="Hapus Jersey"
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-400 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}