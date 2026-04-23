import type { AnalysisResult } from "../types";
import { ScoreRing } from "./ScoreRing";
import { KeywordTags } from "./KeywordTags";
import { FileText, Target, Zap, Wrench, ArrowLeft, Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

interface ResultsDashboardProps {
  result: AnalysisResult;
  onReset: () => void;
}

function ScoreBar({ label, score, icon: Icon, delay }: { label: string; score: number; icon: React.ElementType; delay: number }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const getColor = () => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 60) return "bg-amber-500";
    if (score >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  useState(() => {
    const timer = setTimeout(() => {
      const duration = 1000;
      const startTime = performance.now();
      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimatedScore(Math.round(eased * score));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }, delay);
    return () => {};
  });

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100">
        <Icon className="w-4 h-4 text-gray-600" />
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          <span className="text-sm font-bold text-gray-900">{animatedScore}/100</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-1000 ease-out ${getColor()}`}
            style={{ width: `${animatedScore}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function DetailSection({
  title,
  details,
}: {
  title: string;
  details: Record<string, { score: number; feedback: string }>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <span className="text-sm font-semibold text-gray-700">{title}</span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        )}
      </button>
      {open && (
        <div className="px-4 py-3 space-y-3">
          {Object.entries(details).map(([key, detail]) => (
            <div key={key} className="flex items-start gap-3">
              <div
                className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                  detail.score >= 60
                    ? "bg-emerald-500"
                    : detail.score >= 30
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
              />
              <div>
                <p className="text-sm text-gray-700 capitalize">
                  {key.replace(/_/g, " ")}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{detail.feedback}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getScoreLabel(score: number) {
  if (score >= 80) return { text: "Excellent", color: "text-emerald-600" };
  if (score >= 60) return { text: "Good", color: "text-amber-600" };
  if (score >= 40) return { text: "Fair", color: "text-orange-600" };
  return { text: "Needs Work", color: "text-red-600" };
}

export function ResultsDashboard({ result, onReset }: ResultsDashboardProps) {
  const label = getScoreLabel(result.overall_score);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Analyze another resume
        </button>

        {/* Overall Score */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
            <ScoreRing
              score={result.overall_score}
              size={160}
              strokeWidth={10}
              label="ATS Score"
            />
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Your Resume ATS Score
              </h2>
              <p className={`text-lg font-semibold ${label.color} mb-3`}>
                {label.text}
              </p>
              <p className="text-sm text-gray-500 leading-relaxed">
                {result.overall_score >= 80
                  ? "Your resume is well-optimized for ATS systems. It should pass through most automated screening processes successfully."
                  : result.overall_score >= 60
                    ? "Your resume has a solid foundation but there's room for improvement. Focus on the missing keywords and suggestions below."
                    : result.overall_score >= 40
                      ? "Your resume needs targeted improvements to pass through ATS systems. Pay close attention to the missing keywords and formatting suggestions."
                      : "Your resume is not well-optimized for ATS. Consider a comprehensive rewrite focusing on the job requirements and the suggestions below."}
              </p>
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">
            Score Breakdown
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <ScoreRing
              score={result.keyword_score}
              size={100}
              strokeWidth={6}
              label="Keywords"
              delay={200}
            />
            <ScoreRing
              score={result.format_score}
              size={100}
              strokeWidth={6}
              label="Format"
              delay={400}
            />
            <ScoreRing
              score={result.impact_score}
              size={100}
              strokeWidth={6}
              label="Impact"
              delay={600}
            />
            <ScoreRing
              score={result.skills_score}
              size={100}
              strokeWidth={6}
              label="Skills"
              delay={800}
            />
          </div>
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <ScoreBar label="Keyword Match" score={result.keyword_score} icon={Target} delay={200} />
            <ScoreBar label="Format & Structure" score={result.format_score} icon={FileText} delay={400} />
            <ScoreBar label="Impact & Achievements" score={result.impact_score} icon={Zap} delay={600} />
            <ScoreBar label="Skills Relevance" score={result.skills_score} icon={Wrench} delay={800} />
          </div>
        </div>

        {/* Keywords */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Keyword Analysis
          </h3>
          <KeywordTags
            matched={result.matched_keywords}
            missing={result.missing_keywords}
          />
        </div>

        {/* Section Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Detailed Analysis
          </h3>
          <div className="space-y-3">
            <DetailSection
              title="Format & Structure"
              details={result.section_analysis.format.details}
            />
            <DetailSection
              title="Impact & Achievements"
              details={result.section_analysis.impact.details}
            />
            <DetailSection
              title="Skills Relevance"
              details={result.section_analysis.skills.details}
            />
          </div>
        </div>

        {/* Suggestions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Improvement Suggestions
          </h3>
          <div className="space-y-3">
            {result.suggestions.map((suggestion, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-lg bg-gray-50"
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {suggestion}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-8">
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
          >
            Analyze Another Resume
          </button>
        </div>
      </div>
    </div>
  );
}
