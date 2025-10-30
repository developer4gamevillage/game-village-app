import { createClient } from '@supabase/supabase-js';

// Supabase credentials
const supabaseUrl = 'https://egqxzteykcrjitklgict.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVncXh6dGV5a2Nyaml0a2xnaWN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA2NDU0MjcsImV4cCI6MjA3NjIyMTQyN30.CWtjbb-iGZFKCSARi_6cr8av7etromO99C2v5UZy4H4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          name: string;
          pin: string;
          role: 'admin' | 'staff';
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          pin: string;
          role: 'admin' | 'staff';
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          pin?: string;
          role?: 'admin' | 'staff';
          is_active?: boolean;
          updated_at?: string;
        };
      };
      games: {
        Row: {
          id: string;
          name: string;
          icon: string;
          durations: number[];
          pricing: Record<string, number>;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          icon: string;
          durations: number[];
          pricing: Record<string, number>;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          icon?: string;
          durations?: number[];
          pricing?: Record<string, number>;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          game_id: string;
          game_name: string;
          game_icon: string;
          date: string;
          start_time: string;
          end_time: string | null;
          duration: number;
          amount: number;
          status: 'scheduled' | 'ongoing' | 'completed';
          staff_name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          game_name: string;
          game_icon: string;
          date: string;
          start_time: string;
          end_time?: string | null;
          duration: number;
          amount: number;
          status: 'scheduled' | 'ongoing' | 'completed';
          staff_name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          game_name?: string;
          game_icon?: string;
          date?: string;
          start_time?: string;
          end_time?: string | null;
          duration?: number;
          amount?: number;
          status?: 'scheduled' | 'ongoing' | 'completed';
          staff_name?: string;
          updated_at?: string;
        };
      };
      expenses: {
        Row: {
          id: string;
          game_id: string | null;
          game_name: string | null;
          game_icon: string | null;
          item: string;
          amount: number;
          description: string | null;
          date: string;
          staff_name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          game_id?: string | null;
          game_name?: string | null;
          game_icon?: string | null;
          item: string;
          amount: number;
          description?: string | null;
          date: string;
          staff_name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string | null;
          game_name?: string | null;
          game_icon?: string | null;
          item?: string;
          amount?: number;
          description?: string | null;
          date?: string;
          staff_name?: string;
          updated_at?: string;
        };
      };
    };
  };
}
