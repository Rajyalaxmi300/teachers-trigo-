/*
  # Trigno Tower Game Database Schema

  ## Overview
  This migration creates the complete database schema for the Trigno Tower game-based learning platform.

  ## New Tables

  ### 1. `profiles`
  User profile information extending Supabase auth
  - `id` (uuid, pk) - References auth.users
  - `username` (text) - Unique username
  - `role` (text) - 'student' or 'teacher'
  - `created_at` (timestamptz)

  ### 2. `default_questions`
  Permanent question bank always available in the game
  - `id` (uuid, pk)
  - `question` (text) - The question text
  - `option_a` (text)
  - `option_b` (text)
  - `option_c` (text)
  - `option_d` (text)
  - `correct_answer` (text) - 'A', 'B', 'C', or 'D'
  - `difficulty` (text) - 'EASY', 'MEDIUM', 'HARD'
  - `points` (int) - Points awarded
  - `subject` (text) - Subject category
  - `created_at` (timestamptz)

  ### 3. `teacher_questions`
  Questions created by teachers for assessments
  - `id` (uuid, pk)
  - `teacher_id` (uuid) - References profiles
  - `question` (text)
  - `option_a` (text)
  - `option_b` (text)
  - `option_c` (text)
  - `option_d` (text)
  - `correct_answer` (text)
  - `difficulty` (text)
  - `points` (int)
  - `subject` (text)
  - `is_active` (boolean) - Whether question is currently in use
  - `created_at` (timestamptz)

  ### 4. `game_sessions`
  Records of individual game sessions
  - `id` (uuid, pk)
  - `user_id` (uuid) - References profiles
  - `score` (int)
  - `tower_height` (int) - Number of blocks in tower
  - `questions_answered` (int)
  - `correct_answers` (int)
  - `wrong_answers` (int)
  - `lives_remaining` (int)
  - `streak` (int) - Consecutive correct answers
  - `completed_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Students can read default questions and teacher questions
  - Only teachers can create/manage teacher questions
  - Users can view their own game sessions
  - Profiles are readable by authenticated users
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher')),
  created_at timestamptz DEFAULT now()
);

-- Create default_questions table
CREATE TABLE IF NOT EXISTS default_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  option_a text NOT NULL,
  option_b text NOT NULL,
  option_c text NOT NULL,
  option_d text NOT NULL,
  correct_answer text NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  difficulty text NOT NULL DEFAULT 'MEDIUM' CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
  points int NOT NULL DEFAULT 10,
  subject text NOT NULL DEFAULT 'General',
  created_at timestamptz DEFAULT now()
);

-- Create teacher_questions table
CREATE TABLE IF NOT EXISTS teacher_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  question text NOT NULL,
  option_a text NOT NULL,
  option_b text NOT NULL,
  option_c text NOT NULL,
  option_d text NOT NULL,
  correct_answer text NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  difficulty text NOT NULL DEFAULT 'MEDIUM' CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
  points int NOT NULL DEFAULT 10,
  subject text NOT NULL DEFAULT 'General',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create game_sessions table
CREATE TABLE IF NOT EXISTS game_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  score int DEFAULT 0,
  tower_height int DEFAULT 0,
  questions_answered int DEFAULT 0,
  correct_answers int DEFAULT 0,
  wrong_answers int DEFAULT 0,
  lives_remaining int DEFAULT 3,
  streak int DEFAULT 0,
  completed_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE default_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
CREATE POLICY "Profiles are viewable by authenticated users"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Policies for default_questions
CREATE POLICY "Default questions are viewable by authenticated users"
  ON default_questions FOR SELECT
  TO authenticated
  USING (true);

-- Policies for teacher_questions
CREATE POLICY "Teacher questions are viewable by authenticated users"
  ON teacher_questions FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Teachers can insert their own questions"
  ON teacher_questions FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = teacher_id AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
  );

CREATE POLICY "Teachers can update their own questions"
  ON teacher_questions FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = teacher_id AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
  )
  WITH CHECK (
    auth.uid() = teacher_id AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
  );

CREATE POLICY "Teachers can delete their own questions"
  ON teacher_questions FOR DELETE
  TO authenticated
  USING (
    auth.uid() = teacher_id AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
  );

-- Policies for game_sessions
CREATE POLICY "Users can view their own game sessions"
  ON game_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own game sessions"
  ON game_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view leaderboard (all sessions)"
  ON game_sessions FOR SELECT
  TO authenticated
  USING (true);

-- Insert default questions
INSERT INTO default_questions (question, option_a, option_b, option_c, option_d, correct_answer, difficulty, points, subject) VALUES
('What is sin(π/2)?', '0', '1', '-1', 'undefined', 'B', 'EASY', 10, 'Trigonometry'),
('What is cos(0)?', '0', '1', '-1', 'undefined', 'B', 'EASY', 10, 'Trigonometry'),
('What is tan(π/4)?', '0', '1', '√2', 'undefined', 'B', 'EASY', 10, 'Trigonometry'),
('What is sin(π)?', '0', '1', '-1', 'π', 'A', 'EASY', 10, 'Trigonometry'),
('What is cos(π)?', '0', '1', '-1', 'π', 'C', 'EASY', 10, 'Trigonometry'),
('What is sin(3π/2)?', '0', '1', '-1', 'undefined', 'C', 'MEDIUM', 20, 'Trigonometry'),
('What is cos(π/2)?', '0', '1', '-1', 'undefined', 'A', 'MEDIUM', 20, 'Trigonometry'),
('What is tan(π/2)?', '0', '1', '-1', 'undefined', 'D', 'MEDIUM', 20, 'Trigonometry'),
('What is cos(2π/3)?', '1/2', '-1/2', '√3/2', '-√3/2', 'B', 'HARD', 30, 'Trigonometry'),
('What is sin(7π/6)?', '1/2', '-1/2', '√3/2', '-√3/2', 'B', 'HARD', 30, 'Trigonometry'),
('What is 2 + 2?', '3', '4', '5', '6', 'B', 'EASY', 10, 'Mathematics'),
('What is 5 × 3?', '8', '12', '15', '18', 'C', 'EASY', 10, 'Mathematics'),
('What is 100 ÷ 4?', '20', '25', '30', '40', 'B', 'EASY', 10, 'Mathematics'),
('What is 12²?', '124', '144', '164', '184', 'B', 'MEDIUM', 20, 'Mathematics'),
('What is √81?', '7', '8', '9', '10', 'C', 'MEDIUM', 20, 'Mathematics');
