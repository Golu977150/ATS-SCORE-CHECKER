
/*
  # Create resume_analyses table

  1. New Tables
    - `resume_analyses`
      - `id` (uuid, primary key)
      - `resume_text` (text, the parsed resume content)
      - `job_description` (text, the job description to match against)
      - `overall_score` (integer, 0-100 ATS compatibility score)
      - `keyword_score` (integer, 0-100 keyword match score)
      - `format_score` (integer, 0-100 formatting/structure score)
      - `impact_score` (integer, 0-100 impact/achievements score)
      - `skills_score` (integer, 0-100 skills relevance score)
      - `matched_keywords` (jsonb, keywords found in both resume and job)
      - `missing_keywords` (jsonb, important keywords missing from resume)
      - `suggestions` (jsonb, array of improvement suggestions)
      - `section_analysis` (jsonb, per-section breakdown)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `resume_analyses` table
    - Add policy for anyone to insert (anonymous usage)
    - Add policy for anyone to read their own analyses by id
*/

CREATE TABLE IF NOT EXISTS resume_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_text text NOT NULL,
  job_description text NOT NULL,
  overall_score integer NOT NULL DEFAULT 0,
  keyword_score integer NOT NULL DEFAULT 0,
  format_score integer NOT NULL DEFAULT 0,
  impact_score integer NOT NULL DEFAULT 0,
  skills_score integer NOT NULL DEFAULT 0,
  matched_keywords jsonb DEFAULT '[]'::jsonb,
  missing_keywords jsonb DEFAULT '[]'::jsonb,
  suggestions jsonb DEFAULT '[]'::jsonb,
  section_analysis jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE resume_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert analyses"
  ON resume_analyses FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read analyses by id"
  ON resume_analyses FOR SELECT
  TO anon, authenticated
  USING (true);
