import { supabase } from './supabase';
import { Player } from '@/types/players';

// 1. Fungsi mengambil banyak pemain (bisa difilter klub atau nama)
export async function getPlayers(clubFilter?: string, searchQuery?: string): Promise<Player[]> {
  let query = supabase.from('players').select('*').order('name', { ascending: true });

  // Jika user memilih klub tertentu (misal: "Persib Bandung")
  if (clubFilter) {
    query = query.eq('club_name', clubFilter);
  }

  // Jika user mengetik nama di kolom pencarian
  if (searchQuery) {
    query = query.ilike('name', `%${searchQuery}%`);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching players:', error);
    return [];
  }
  return data as Player[];
}

// 2. Fungsi mengambil data 1 pemain spesifik berdasarkan slug
export async function getPlayerBySlug(slug: string): Promise<Player | null> {
  const { data, error } = await supabase
    .from('players')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error) return null;
  return data as Player;
}