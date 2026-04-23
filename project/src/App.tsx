import { useState, useCallback } from "react";
import { analyzeResume } from "./lib/api";
import { ResultsDashboard } from "./components/ResultsDashboard";
import type { AnalysisResult } from "./types";
import {
  Shield,
  Upload,
  Briefcase,
  ArrowRight,
  Loader2,
  FileText,
  Target,
  Zap,
  CheckCircle2,
} from "lucide-react";

type AppState = "input" | "loading" | "results";

function App() {
  const [state, setState] = useState<AppState>("input");
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = useCallback(
    async (file: File) => {
      if (file.type === "application/pdf") {
        setError("PDF parsing requires a server. Please paste your resume text instead.");
        return;
      }
      if (
        file.type === "text/plain" ||
        file.name.endsWith(".txt") ||
        file.type === "text/csv"
      ) {
        const text = await file.text();
        setResumeText(text);
      } else {
        setError("Please upload a .txt file or paste your resume text directly.");
      }
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileUpload(file);
    },
    [handleFileUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragActive(false);
  }, []);

  const handleSubmit = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setError("Please provide both your resume and the job description.");
      return;
    }

    setError("");
    setState("loading");

    try {
      const analysisResult = await analyzeResume(resumeText, jobDescription);
      setResult(analysisResult);
      setState("results");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Analysis failed. Please try again."
      );
      setState("input");
    }
  };

  const handleReset = () => {
    setState("input");
    setResult(null);
    setError("");
  };

  if (state === "results" && result) {
    return <ResultsDashboard result={result} onReset={handleReset} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <header className="relative overflow-hidden bg-gray-900">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-blue-300 text-xs font-medium mb-6 backdrop-blur-sm border border-white/10">
            <Shield className="w-3.5 h-3.5" />
            Free ATS Resume Checker
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-4 leading-tight">
            Will Your Resume
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
              Beat the ATS?
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Paste your resume and job description to get a detailed ATS
            compatibility score with actionable improvement tips.
          </p>
        </div>
      </header>

      {/* Features strip */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Keyword Match
              </p>
              <p className="text-xs text-gray-500">
                Find missing keywords from the job posting
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Format Check
              </p>
              <p className="text-xs text-gray-500">
                Verify ATS-friendly structure and layout
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Zap className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Impact Score
              </p>
              <p className="text-xs text-gray-500">
                Measure quantifiable achievements
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Input Form */}
      <main className="max-w-5xl mx-auto px-4 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Resume Input */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Upload className="w-5 h-5 text-gray-400" />
              <h2 className="text-lg font-bold text-gray-900">Your Resume</h2>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Paste your resume text or drag &amp; drop a .txt file.
            </p>

            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`relative rounded-xl border-2 border-dashed transition-colors ${
                dragActive
                  ? "border-blue-400 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              {resumeText ? (
                <div className="relative">
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    className="w-full h-64 p-4 text-sm text-gray-700 bg-transparent resize-none focus:outline-none rounded-xl font-mono leading-relaxed"
                    placeholder="Paste your resume here..."
                  />
                  <button
                    onClick={() => setResumeText("")}
                    className="absolute top-2 right-2 text-xs text-gray-400 hover:text-gray-600 px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
                  >
                    Clear
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-64 cursor-pointer">
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <Upload className="w-8 h-8" />
                    <p className="text-sm font-medium">
                      Drop a .txt file or click to upload
                    </p>
                    <p className="text-xs">Or paste your resume below</p>
                  </div>
                  <input
                    type="file"
                    accept=".txt,text/plain"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file);
                    }}
                  />
                </label>
              )}
            </div>

            {!resumeText && (
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="w-full h-32 p-4 text-sm text-gray-700 bg-gray-50 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white border border-gray-200 mt-3 font-mono leading-relaxed"
                placeholder="Or start typing/pasting your resume here..."
              />
            )}
          </div>

          {/* Job Description Input */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className="w-5 h-5 text-gray-400" />
              <h2 className="text-lg font-bold text-gray-900">
                Job Description
            </h2>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Paste the job description you want to match against.
            </p>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full h-80 p-4 text-sm text-gray-700 bg-gray-50 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white border border-gray-200 font-mono leading-relaxed"
              placeholder="Paste the job description here...&#10;&#10;Example:&#10;We are looking for a Senior Software Engineer with 5+ years of experience in React, TypeScript, and Node.js. The ideal candidate will have experience with cloud services (AWS/Azure), CI/CD pipelines, and agile methodologies..."
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Submit */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleSubmit}
            disabled={state === "loading"}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gray-900 text-white rounded-xl font-semibold text-base hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-900/20 hover:shadow-gray-900/30"
          >
            {state === "loading" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing Resume...
              </>
            ) : (
              <>
                Analyze Resume
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>

        {/* How it works */}
        <div className="mt-16">
          <h3 className="text-center text-lg font-bold text-gray-900 mb-8">
            How It Works
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                <span className="text-lg font-bold text-blue-600">1</span>
              </div>
              <h4 className="text-sm font-semibold text-gray-900 mb-1">
                Paste Your Content
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Add your resume text and the target job description
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center mx-auto mb-3">
                <span className="text-lg font-bold text-teal-600">2</span>
              </div>
              <h4 className="text-sm font-semibold text-gray-900 mb-1">
                Get Your Score
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Receive a detailed ATS compatibility score across 4 dimensions
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-3">
                <span className="text-lg font-bold text-amber-600">3</span>
              </div>
              <h4 className="text-sm font-semibold text-gray-900 mb-1">
                Improve Your Resume
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Follow actionable suggestions to boost your ATS score
              </p>
            </div>
          </div>
        </div>

        {/* Trust signals */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            No sign-up required
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            100% free
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Instant results
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Privacy-first: data not stored permanently
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-6 text-center text-xs text-gray-400">
          ATS Resume Score Checker &mdash; Optimize your resume for applicant tracking systems
        </div>
      </footer>
    </div>
  );
}

export default App;
