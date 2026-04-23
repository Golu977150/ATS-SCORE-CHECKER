import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AnalysisRequest {
  resume_text: string;
  job_description: string;
}

function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
    "being", "have", "has", "had", "do", "does", "did", "will", "would",
    "could", "should", "may", "might", "must", "shall", "can", "need",
    "dare", "ought", "used", "it", "its", "this", "that", "these", "those",
    "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you",
    "your", "yours", "yourself", "yourselves", "he", "him", "his", "she",
    "her", "hers", "they", "them", "their", "theirs", "what", "which",
    "who", "whom", "when", "where", "why", "how", "all", "each", "every",
    "both", "few", "more", "most", "other", "some", "such", "no", "nor",
    "not", "only", "own", "same", "so", "than", "too", "very", "just",
    "because", "as", "until", "while", "about", "between", "through",
    "during", "before", "after", "above", "below", "up", "down", "out",
    "off", "over", "under", "again", "further", "then", "once", "here",
    "there", "also", "if", "into", "any", "many", "much", "get", "got",
    "make", "made", "like", "well", "back", "even", "still", "way",
    "take", "come", "know", "see", "think", "look", "give", "use",
    "find", "tell", "ask", "work", "seem", "feel", "try", "leave",
    "call", "keep", "let", "begin", "show", "hear", "play", "run",
    "move", "live", "believe", "hold", "bring", "happen", "write",
    "provide", "sit", "stand", "lose", "pay", "meet", "include",
    "continue", "set", "learn", "change", "lead", "understand", "watch",
    "follow", "stop", "create", "speak", "read", "allow", "add",
    "spend", "grow", "open", "walk", "win", "offer", "remember",
    "love", "consider", "appear", "buy", "wait", "serve", "die", "send",
    "expect", "build", "stay", "fall", "cut", "reach", "kill", "remain",
    "per", "etc", "eg", "ie", "vs", "via", "using", "used", "use",
    "able", "also", "able", "based", "including", "included", "include",
    "required", "require", "requires", "requiring", "preferred", "prefer",
    "experience", "experienced", "working", "work", "worked", "works",
    "ability", "strong", "excellent", "good", "great", "high", "low",
    "new", "old", "large", "small", "big", "little", "long", "short",
    "important", "significant", "key", "major", "minimum", "maximum",
    "at", "least", "years", "year", "plus", "etc", "role", "position",
    "job", "candidate", "team", "company", "organization", "will",
    "responsible", "responsibilities", "ensure", "across", "within",
    "about", "help", "helping", "looking", "seeking", "hire", "hiring",
    "join", "joining", "opportunity", "environment", "culture", "value",
    "values", "mission", "vision", "goal", "goals", "objective",
    "objectives", "qualifications", "qualified", "skills", "skill",
    "education", "educational", "degree", "bachelor", "master", "phd",
    "certification", "certified", "license", "licensed", "background",
    "history", "record", "track", "demonstrated", "proven", "prior",
    "previous", "current", "recent", "relevant", "related", "field",
    "industry", "sector", "market", "business", "corporate", "office",
    "location", "remote", "hybrid", "onsite", "full", "time", "part",
    "contract", "permanent", "temporary", "intern", "internship",
    "entry", "level", "mid", "senior", "lead", "manager", "director",
    "vp", "head", "chief", "executive", "president", "officer",
    "department", "division", "unit", "group", "function", "area",
    "region", "territory", "zone", "district", "branch", "subsidiary",
    "affiliate", "partner", "client", "customer", "vendor", "supplier",
    "stakeholder", "shareholder", "investor", "board", "committee",
    "council", "association", "society", "institute", "foundation",
    "agency", "bureau", "authority", "commission", "corporation",
    "enterprise", "firm", "practice", "consultancy", "startup",
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\-\/\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  const bigrams: string[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    bigrams.push(`${words[i]} ${words[i + 1]}`);
  }

  const trigrams: string[] = [];
  for (let i = 0; i < words.length - 2; i++) {
    trigrams.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }

  return [...new Set([...trigrams, ...bigrams, ...words])];
}

function extractTechnicalTerms(text: string): string[] {
  const techPatterns = [
    /\b[A-Z][a-z]*(?:\.js|\.ts|\.py|\.rb|\.go|\.rs|\.java|\.cpp|\.c)\b/g,
    /\b(?:React|Angular|Vue|Svelte|Next\.js|Nuxt|Gatsby|Remix)\b/gi,
    /\b(?:Node|Django|Flask|Rails|Express|FastAPI|Spring|Laravel|Symfony)\b/gi,
    /\b(?:AWS|Azure|GCP|Google Cloud|Amazon Web Services)\b/gi,
    /\b(?:Docker|Kubernetes|K8s|Terraform|Ansible|Jenkins|CI\/CD|GitHub Actions)\b/gi,
    /\b(?:SQL|NoSQL|MongoDB|PostgreSQL|MySQL|Redis|Elasticsearch|DynamoDB)\b/gi,
    /\b(?:Python|Java|JavaScript|TypeScript|Go|Rust|C\+\+|Ruby|PHP|Swift|Kotlin|Scala)\b/gi,
    /\b(?:Git|GitHub|GitLab|Bitbucket|SVN)\b/gi,
    /\b(?:REST|GraphQL|gRPC|WebSocket|API|APIs)\b/gi,
    /\b(?:Agile|Scrum|Kanban|Lean|SAFe|Waterfall)\b/gi,
    /\b(?:Machine Learning|Deep Learning|AI|NLP|Computer Vision|Data Science)\b/gi,
    /\b(?:Figma|Sketch|Adobe|Photoshop|Illustrator|InDesign)\b/gi,
    /\b(?:Excel|PowerPoint|Word|SharePoint|Teams|Slack|Jira|Confluence)\b/gi,
    /\b(?:SAP|Salesforce|Oracle|ServiceNow|Workday|HubSpot)\b/gi,
    /\b(?:HTML|CSS|SASS|SCSS|LESS|Tailwind|Bootstrap|Material)\b/gi,
    /\b(?:Webpack|Vite|Rollup|Babel|ESLint|Prettier)\b/gi,
    /\b(?:Jest|Mocha|Cypress|Playwright|Selenium|PyTest|RSpec)\b/gi,
    /\b(?:Linux|Unix|Bash|Shell|PowerShell|Windows|macOS)\b/gi,
    /\b(?:TCP\/IP|HTTP|HTTPS|DNS|SSL|TLS|VPN|Firewall)\b/gi,
    /\b(?:SEO|SEM|PPC|Google Analytics|Google Ads|Facebook Ads)\b/gi,
    /\b(?:Photoshop|Illustrator|After Effects|Premiere|Final Cut)\b/gi,
    /\b(?:Project Management|Product Management|Program Management)\b/gi,
    /\b(?:Six Sigma|PMP|PRINCE2|ITIL|COBIT)\b/gi,
    /\b(?:Tableau|Power BI|Looker|Metabase|Superset)\b/gi,
    /\b(?:Spark|Hadoop|Kafka|RabbitMQ|Airflow|dbt)\b/gi,
  ];

  const terms = new Set<string>();
  for (const pattern of techPatterns) {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach((m) => terms.add(m.trim()));
    }
  }

  return Array.from(terms);
}

function analyzeKeywordMatch(
  resumeText: string,
  jobDescription: string
): {
  score: number;
  matched: string[];
  missing: string[];
} {
  const jobKeywords = extractKeywords(jobDescription);
  const jobTechTerms = extractTechnicalTerms(jobDescription);
  const resumeLower = resumeText.toLowerCase();

  const allJobTerms = [...new Set([...jobTechTerms, ...jobKeywords])];

  const importantTerms = allJobTerms.filter((term) => {
    const termLower = term.toLowerCase();
    const count = (jobDescription.toLowerCase().match(new RegExp(termLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
    return count >= 1;
  });

  const matched: string[] = [];
  const missing: string[] = [];

  for (const term of importantTerms) {
    const termLower = term.toLowerCase();
    const regex = new RegExp(termLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    if (regex.test(resumeLower)) {
      matched.push(term);
    } else {
      missing.push(term);
    }
  }

  const totalTerms = importantTerms.length || 1;
  const score = Math.round((matched.length / totalTerms) * 100);

  return { score: Math.min(score, 100), matched, missing: missing.slice(0, 20) };
}

function analyzeFormat(resumeText: string): {
  score: number;
  details: Record<string, { score: number; feedback: string }>;
} {
  const details: Record<string, { score: number; feedback: string }> = {};
  const lines = resumeText.split("\n").filter((l) => l.trim().length > 0);

  // Check for contact info
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(resumeText);
  const hasPhone = /[\(]?\d{3}[\)]?[-.\s]?\d{3}[-.\s]?\d{4}/.test(resumeText);
  const hasLinkedIn = /linkedin/i.test(resumeText);
  const contactScore = (hasEmail ? 30 : 0) + (hasPhone ? 20 : 0) + (hasLinkedIn ? 10 : 0);
  details["contact_info"] = {
    score: contactScore,
    feedback: !hasEmail
      ? "Add an email address for contact"
      : !hasPhone
        ? "Add a phone number"
        : !hasLinkedIn
          ? "Consider adding your LinkedIn profile"
          : "Contact information is complete",
  };

  // Check for sections
  const sectionKeywords = [
    "experience",
    "education",
    "skills",
    "summary",
    "objective",
    "projects",
    "certifications",
    "awards",
    "publications",
    "volunteer",
    "interests",
    "references",
    "professional",
    "work history",
    "employment",
    "academic",
    "technical",
    "qualifications",
    "achievements",
    "accomplishments",
  ];
  const resumeLower = resumeText.toLowerCase();
  const foundSections = sectionKeywords.filter((s) => resumeLower.includes(s));
  const sectionScore = Math.min(Math.round((foundSections.length / 4) * 60), 60);
  details["sections"] = {
    score: sectionScore,
    feedback:
      foundSections.length < 3
        ? `Add more standard sections. Found: ${foundSections.join(", ") || "none"}. Expected: Experience, Education, Skills`
        : `Good section structure. Found: ${foundSections.join(", ")}`,
  };

  // Check for bullet points / action verbs
  const bulletCount = (resumeText.match(/^[\s]*[•\-\*\u2022\u25CF\u25CB]/gm) || []).length;
  const actionVerbs = [
    "achieved", "administered", "analyzed", "appointed", "approved",
    "arranged", "assessed", "assigned", "attained", "authored",
    "automated", "balanced", "boosted", "built", "cataloged",
    "centralized", "championed", "coached", "collaborated", "compiled",
    "completed", "composed", "conceptualized", "conducted", "consolidated",
    "constructed", "consulted", "contributed", "controlled", "converted",
    "coordinated", "created", "cultivated", "customized", "decreased",
    "defined", "delegated", "delivered", "demonstrated", "designed",
    "developed", "devised", "directed", "discovered", "doubled",
    "drafted", "earned", "edited", "educated", "elevated",
    "eliminated", "enabled", "encouraged", "engineered", "enhanced",
    "ensured", "established", "evaluated", "exceeded", "executed",
    "expanded", "expedited", "facilitated", "finalized", "forecasted",
    "formulated", "founded", "generated", "governed", "grew",
    "guided", "headed", "hired", "identified", "implemented",
    "improved", "increased", "influenced", "initiated", "innovated",
    "inspected", "inspired", "instituted", "integrated", "introduced",
    "invented", "investigated", "launched", "led", "leveraged",
    "maintained", "managed", "maximized", "mentored", "merged",
    "minimized", "mobilized", "modernized", "monitored", "motivated",
    "navigated", "negotiated", "optimized", "orchestrated", "organized",
    "outperformed", "overhauled", "oversaw", "partnered", "performed",
    "persuaded", "pioneered", "planned", "prepared", "presented",
    "prioritized", "processed", "produced", "programmed", "projected",
    "promoted", "proposed", "provided", "published", "pursued",
    "raised", "ranked", "realigned", "received", "recommended",
    "reconciled", "recruited", "redesigned", "reduced", "refined",
    "reformed", "remodeled", "reorganized", "represented", "researched",
    "resolved", "restored", "restructured", "revamped", "reviewed",
    "revitalized", "saved", "secured", "shaped", "simplified",
    "solved", "spearheaded", "standardized", "steered", "streamlined",
    "strengthened", "structured", "supervised", "surpassed", "sustained",
    "synthesized", "targeted", "trained", "transformed", "translated",
    "troubleshot", "unified", "upgraded", "utilized", "validated",
    "verified", "visualized", "volunteered", "won",
  ];
  const resumeWords = resumeLower.split(/\s+/);
  const usedActionVerbs = actionVerbs.filter((v) => resumeWords.includes(v));
  const bulletScore = Math.min(bulletCount * 3, 20);
  const actionVerbScore = Math.min(usedActionVerbs.length * 2, 20);
  details["bullet_points"] = {
    score: bulletScore + actionVerbScore,
    feedback:
      bulletCount < 5
        ? "Use more bullet points to list achievements"
        : "Good use of bullet points",
  };
  details["action_verbs"] = {
    score: actionVerbScore,
    feedback:
      usedActionVerbs.length < 5
        ? `Use more strong action verbs. Found: ${usedActionVerbs.slice(0, 5).join(", ")}`
        : `Good use of action verbs. Found: ${usedActionVerbs.slice(0, 8).join(", ")}`,
  };

  const totalScore = Math.min(
    contactScore + sectionScore + bulletScore + actionVerbScore,
    100
  );

  return { score: totalScore, details };
}

function analyzeImpact(resumeText: string): {
  score: number;
  details: Record<string, { score: number; feedback: string }>;
} {
  const details: Record<string, { score: number; feedback: string }> = {};

  // Quantifiable achievements
  const numberPatterns = resumeText.match(
    /(\d+%|\$\d+|\d+\+?\s*(?:million|billion|thousand|users|customers|clients|projects|people|team|members|employees|revenue|sales|growth|increase|decrease|reduction|improvement|savings|roi|projects))/gi
  ) || [];
  const quantScore = Math.min(numberPatterns.length * 10, 40);
  details["quantifiable_achievements"] = {
    score: quantScore,
    feedback:
      numberPatterns.length < 3
        ? "Add more quantifiable achievements (e.g., 'Increased sales by 25%', 'Managed team of 10')"
        : `Good use of metrics. Found ${numberPatterns.length} quantifiable achievements`,
  };

  // Results-oriented language
  const resultsPhrases = [
    "resulted in", "led to", "increased", "decreased", "improved",
    "reduced", "generated", "saved", "achieved", "exceeded",
    "delivered", "contributed to", "responsible for", "accountable for",
    "drove", "accelerated", "optimized", "streamlined", "transformed",
    "grew", "expanded", "launched", "established", "built",
  ];
  const resumeLower = resumeText.toLowerCase();
  const foundResults = resultsPhrases.filter((p) => resumeLower.includes(p));
  const resultsScore = Math.min(foundResults.length * 5, 30);
  details["results_language"] = {
    score: resultsScore,
    feedback:
      foundResults.length < 3
        ? "Use more results-oriented language to show impact"
        : `Good results-oriented language. Found: ${foundResults.slice(0, 5).join(", ")}`,
  };

  // Length check
  const wordCount = resumeText.split(/\s+/).length;
  let lengthScore = 0;
  let lengthFeedback = "";
  if (wordCount < 150) {
    lengthScore = 10;
    lengthFeedback = "Resume appears too short. Aim for 300-800 words for a one-page resume";
  } else if (wordCount < 300) {
    lengthScore = 20;
    lengthFeedback = "Resume could be more detailed. Aim for 300-800 words";
  } else if (wordCount <= 800) {
    lengthScore = 30;
    lengthFeedback = "Resume length is appropriate";
  } else if (wordCount <= 1200) {
    lengthScore = 25;
    lengthFeedback = "Resume is on the longer side. Consider condensing to one or two pages";
  } else {
    lengthScore = 15;
    lengthFeedback = "Resume may be too long. Consider focusing on the most relevant experience";
  }
  details["length"] = {
    score: lengthScore,
    feedback: lengthFeedback,
  };

  const totalScore = Math.min(quantScore + resultsScore + lengthScore, 100);

  return { score: totalScore, details };
}

function analyzeSkills(
  resumeText: string,
  jobDescription: string
): {
  score: number;
  details: Record<string, { score: number; feedback: string }>;
} {
  const details: Record<string, { score: number; feedback: string }> = {};

  const resumeTechTerms = extractTechnicalTerms(resumeText);
  const jobTechTerms = extractTechnicalTerms(jobDescription);

  const matchedTech = resumeTechTerms.filter((t) =>
    jobTechTerms.some((jt) => jt.toLowerCase() === t.toLowerCase())
  );
  const missingTech = jobTechTerms.filter(
    (t) => !resumeTechTerms.some((rt) => rt.toLowerCase() === t.toLowerCase())
  );

  const techScore =
    jobTechTerms.length > 0
      ? Math.round((matchedTech.length / jobTechTerms.length) * 50)
      : 25;
  details["technical_skills"] = {
    score: techScore,
    feedback:
      missingTech.length > 0
        ? `Missing technical skills: ${missingTech.join(", ")}`
        : "Technical skills align well with the job",
  };

  // Soft skills from job description
  const softSkillsList = [
    "leadership", "communication", "teamwork", "collaboration", "problem-solving",
    "analytical", "creative", "innovative", "strategic", "organizational",
    "time management", "adaptability", "flexibility", "interpersonal",
    "presentation", "negotiation", "decision-making", "critical thinking",
    "attention to detail", "multitasking", "mentoring", "coaching",
  ];
  const resumeLower = resumeText.toLowerCase();
  const jobLower = jobDescription.toLowerCase();
  const jobSoftSkills = softSkillsList.filter((s) => jobLower.includes(s));
  const matchedSoft = softSkillsList.filter(
    (s) => jobLower.includes(s) && resumeLower.includes(s)
  );

  const softScore =
    jobSoftSkills.length > 0
      ? Math.round((matchedSoft.length / jobSoftSkills.length) * 30)
      : 15;
  details["soft_skills"] = {
    score: softScore,
    feedback:
      matchedSoft.length < jobSoftSkills.length
        ? `Consider highlighting these soft skills: ${jobSoftSkills.filter((s) => !matchedSoft.includes(s)).join(", ")}`
        : "Soft skills are well represented",
  };

  // Skills section presence
  const hasSkillsSection = /skills|technologies|tools|proficiencies|competencies/i.test(
    resumeText
  );
  const skillsSectionScore = hasSkillsSection ? 20 : 0;
  details["skills_section"] = {
    score: skillsSectionScore,
    feedback: hasSkillsSection
      ? "Skills section found"
      : "Add a dedicated skills section to your resume",
  };

  const totalScore = Math.min(techScore + softScore + skillsSectionScore, 100);

  return { score: totalScore, details };
}

function generateSuggestions(
  keywordAnalysis: { matched: string[]; missing: string[] },
  formatAnalysis: { details: Record<string, { score: number; feedback: string }> },
  impactAnalysis: { details: Record<string, { score: number; feedback: string }> },
  skillsAnalysis: { details: Record<string, { score: number; feedback: string }> },
  overallScore: number
): string[] {
  const suggestions: string[] = [];

  if (overallScore >= 80) {
    suggestions.push("Your resume is well-optimized for ATS systems. Minor tweaks could further improve your chances.");
  } else if (overallScore >= 60) {
    suggestions.push("Your resume has a good foundation but needs targeted improvements to maximize ATS compatibility.");
  } else if (overallScore >= 40) {
    suggestions.push("Your resume needs significant improvements to pass through ATS systems effectively.");
  } else {
    suggestions.push("Your resume is not well-optimized for ATS. Consider a comprehensive rewrite focusing on job requirements.");
  }

  if (keywordAnalysis.missing.length > 0) {
    const topMissing = keywordAnalysis.missing.slice(0, 8);
    suggestions.push(`Add these critical keywords from the job description: ${topMissing.join(", ")}`);
  }

  if (keywordAnalysis.missing.length > 8) {
    suggestions.push("Mirror the exact terminology used in the job description (e.g., if they say 'project management', don't write 'project coordination').");
  }

  for (const [, detail] of Object.entries(formatAnalysis.details)) {
    if (detail.score < 30 && detail.feedback) {
      suggestions.push(detail.feedback);
    }
  }

  for (const [, detail] of Object.entries(impactAnalysis.details)) {
    if (detail.score < 20 && detail.feedback) {
      suggestions.push(detail.feedback);
    }
  }

  for (const [, detail] of Object.entries(skillsAnalysis.details)) {
    if (detail.score < 20 && detail.feedback) {
      suggestions.push(detail.feedback);
    }
  }

  suggestions.push("Use a clean, single-column layout without tables, headers/footers, or graphics that ATS systems cannot parse.");
  suggestions.push("Save and submit your resume as a PDF or DOCX file to ensure ATS compatibility.");
  suggestions.push("Tailor your resume for each job application by matching keywords from the specific job description.");

  return [...new Set(suggestions)];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { resume_text, job_description } = (await req.json()) as AnalysisRequest;

    if (!resume_text || !job_description) {
      return new Response(
        JSON.stringify({ error: "Both resume_text and job_description are required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const keywordAnalysis = analyzeKeywordMatch(resume_text, job_description);
    const formatAnalysis = analyzeFormat(resume_text);
    const impactAnalysis = analyzeImpact(resume_text);
    const skillsAnalysis = analyzeSkills(resume_text, job_description);

    const overallScore = Math.round(
      keywordAnalysis.score * 0.35 +
      formatAnalysis.score * 0.2 +
      impactAnalysis.score * 0.25 +
      skillsAnalysis.score * 0.2
    );

    const suggestions = generateSuggestions(
      keywordAnalysis,
      formatAnalysis,
      impactAnalysis,
      skillsAnalysis,
      overallScore
    );

    const sectionAnalysis = {
      keywords: keywordAnalysis,
      format: formatAnalysis,
      impact: impactAnalysis,
      skills: skillsAnalysis,
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data, error } = await supabase
      .from("resume_analyses")
      .insert({
        resume_text,
        job_description,
        overall_score: overallScore,
        keyword_score: keywordAnalysis.score,
        format_score: formatAnalysis.score,
        impact_score: impactAnalysis.score,
        skills_score: skillsAnalysis.score,
        matched_keywords: keywordAnalysis.matched,
        missing_keywords: keywordAnalysis.missing,
        suggestions,
        section_analysis: sectionAnalysis,
      })
      .select("id")
      .single();

    if (error) {
      console.error("DB error:", error);
    }

    return new Response(
      JSON.stringify({
        id: data?.id,
        overall_score: overallScore,
        keyword_score: keywordAnalysis.score,
        format_score: formatAnalysis.score,
        impact_score: impactAnalysis.score,
        skills_score: skillsAnalysis.score,
        matched_keywords: keywordAnalysis.matched,
        missing_keywords: keywordAnalysis.missing,
        suggestions,
        section_analysis: sectionAnalysis,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Analysis error:", err);
    return new Response(
      JSON.stringify({ error: "Failed to analyze resume" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
