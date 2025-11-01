import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          role: 'student' | 'teacher';
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          role?: 'student' | 'teacher';
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          role?: 'student' | 'teacher';
          created_at?: string;
        };
      };
      default_questions: {
        Row: {
          id: string;
          question: string;
          option_a: string;
          option_b: string;
          option_c: string;
          option_d: string;
          correct_answer: 'A' | 'B' | 'C' | 'D';
          difficulty: 'EASY' | 'MEDIUM' | 'HARD';
          points: number;
          subject: string;
          created_at: string;
        };
      };
      teacher_questions: {
        Row: {
          id: string;
          teacher_id: string;
          question: string;
          option_a: string;
          option_b: string;
          option_c: string;
          option_d: string;
          correct_answer: 'A' | 'B' | 'C' | 'D';
          difficulty: 'EASY' | 'MEDIUM' | 'HARD';
          points: number;
          subject: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          question: string;
          option_a: string;
          option_b: string;
          option_c: string;
          option_d: string;
          correct_answer: 'A' | 'B' | 'C' | 'D';
          difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
          points?: number;
          subject?: string;
          is_active?: boolean;
          created_at?: string;
        };
      };
      game_sessions: {
        Row: {
          id: string;
          user_id: string;
          score: number;
          tower_height: number;
          questions_answered: number;
          correct_answers: number;
          wrong_answers: number;
          lives_remaining: number;
          streak: number;
          completed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          score?: number;
          tower_height?: number;
          questions_answered?: number;
          correct_answers?: number;
          wrong_answers?: number;
          lives_remaining?: number;
          streak?: number;
          completed_at?: string;
        };
      };
    };
  };
};

export type Question = Database['public']['Tables']['default_questions']['Row'] |
  Database['public']['Tables']['teacher_questions']['Row'];
