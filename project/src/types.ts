export interface AnalysisResult {
  id: string;
  overall_score: number;
  keyword_score: number;
  format_score: number;
  impact_score: number;
  skills_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  suggestions: string[];
  section_analysis: SectionAnalysis;
}

export interface SectionAnalysis {
  keywords: {
    score: number;
    matched: string[];
    missing: string[];
  };
  format: {
    score: number;
    details: Record<string, DetailItem>;
  };
  impact: {
    score: number;
    details: Record<string, DetailItem>;
  };
  skills: {
    score: number;
    details: Record<string, DetailItem>;
  };
}

export interface DetailItem {
  score: number;
  feedback: string;
}
