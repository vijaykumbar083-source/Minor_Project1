
const Application = require("../models/application");
const Job = require("../models/job");

const { extractResumeData } = require("./resumeDataService");
const { generateAIResponse } = require("./geminiService");

// Extract JSON from the AI response.
function extractJSON(response) {
  if (typeof response !== "string" || !response.trim()) {
    throw new Error("AI provider returned an empty response.");
  }

  const cleaned = response
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("AI provider did not return valid JSON.");
  }

  try {
    return JSON.parse(cleaned.substring(start, end + 1));
  } catch (error) {
    throw new Error(
      `Unable to parse AI analysis JSON: ${error.message}`
    );
  }
}

// Validate scores between 0 and 100.
function validateScore(value, fieldName) {
  const score = Number(value);

  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new Error(`Invalid AI score: ${fieldName}`);
  }

  return score;
}

async function analyzeResume(applicationId) {
  // 1. Find application.
  const application = await Application.findById(applicationId);

  if (!application) {
    throw new Error("Application not found.");
  }

  // 2. Find job.
  const job = await Job.findById(application.job);

  if (!job) {
    throw new Error("Job not found.");
  }

  // 3. Extract resume text.
  const resume = await extractResumeData(applicationId);

  if (!resume || !resume.resumeText) {
    throw new Error("Resume text could not be extracted.");
  }

  // 4. Prepare job details.
  const jobDetails = {
    title: job.title,
    experienceLevel: job.experienceLevel,
    skills: job.skills || [],
    description: job.description || "",
    requirements: job.requirements || ""
  };

  // 5. AI prompt: evidence extraction only.
  const prompt = `
You are a professional resume analysis assistant for HireConnect.

Compare the candidate's resume with the job requirements.

JOB DETAILS:
${JSON.stringify(jobDetails, null, 2)}

CANDIDATE RESUME:
${resume.resumeText}

IMPORTANT RULES:

1. Use only evidence available in the resume.
2. Never invent skills, projects, experience or achievements.
3. Recognize genuine equivalent terminology.
4. Do not treat related concepts as proof of a specific skill.
5. Missing information means "not documented", not necessarily that the candidate lacks the ability.
6. Evaluate projects using relevance, ownership, functionality and verification.
7. Give scores between 0 and 100.
8. Do not calculate the final weighted ranking score.
9. Evidence must be based on the resume. Never fabricate quotations.
10. If there are no projects in the resume, return an empty projects array.
11. If a project criterion cannot be evaluated from the resume, use 0 and explain the limitation in the evidence.
12. Do not create a project just to fill the response.

SKILL CATEGORIES:

- matched: Exact skills supported by resume evidence.
- equivalent: Different terminology that genuinely represents the required skill.
- uncertain: Related evidence that is insufficient to confirm the required skill.
- missing: Required job skills for which no supporting evidence was found.

PROJECT EVALUATION:

For every project actually documented in the resume, evaluate:

- relevance: How relevant the project is to this job.
- ownership: Evidence of the candidate's own contribution.
- functionality: Evidence of implemented features and working functionality.
- verification: Evidence of testing, GitHub repository, live demo or measurable results.

RETURN ONLY VALID JSON in this structure:

{
  "skillAnalysis": {
    "matched": [
      {
        "requiredSkill": "HTML5",
        "resumeEvidence": "HTML",
        "matchType": "Exact",
        "reason": "The resume explicitly mentions HTML."
      }
    ],
    "equivalent": [
      {
        "requiredSkill": "Required skill",
        "resumeEvidence": "Equivalent term in resume",
        "reason": "Why the terms are equivalent"
      }
    ],
    "uncertain": [
      {
        "requiredSkill": "Required skill",
        "resumeEvidence": "Related resume evidence",
        "reason": "Why the evidence is insufficient"
      }
    ],
    "missing": [
      "Required skill not documented in resume"
    ]
  },

  "scores": {
    "skills": 0,
    "projectRelevance": 0,
    "projectOwnership": 0,
    "projectFunctionality": 0,
    "projectVerification": 0,
    "technicalDepth": 0,
    "problemSolving": 0,
    "education": 0,
    "learning": 0,
    "responsibilities": 0,
    "ownership": 0,
    "outcomes": 0,
    "recency": 0
  },

  "projects": [
    {
      "projectName": "Actual project name from resume",
      "relevance": 0,
      "ownership": 0,
      "functionality": 0,
      "verification": 0,
      "evidence": [
        "Specific supporting evidence from the resume"
      ]
    }
  ],

  "confidence": 0,

  "limitations": [
    "Information not documented in the resume"
  ]
}

For missing evidence:
- Use 0 for the corresponding score.
- Use empty arrays when no evidence exists.
- Do not invent project names or evidence.
- Return no Markdown or explanation outside the JSON.
`;

  // 6. Get evidence analysis from Groq.
  const aiResponse = await generateAIResponse(prompt);

  // 7. Parse JSON.
  const analysis = extractJSON(aiResponse);

  // 8. Validate response structure.
  if (
    !analysis ||
    typeof analysis !== "object" ||
    !analysis.skillAnalysis ||
    !analysis.scores ||
    !Array.isArray(analysis.projects)
  ) {
    throw new Error("AI provider returned an incomplete analysis.");
  }

  // 9. Validate skill categories.
  const skillCategories = [
    "matched",
    "equivalent",
    "uncertain",
    "missing"
  ];

  for (const category of skillCategories) {
    if (!Array.isArray(analysis.skillAnalysis[category])) {
      throw new Error(
        `Invalid skill analysis category: ${category}`
      );
    }
  }

  // 10. Validate extracted evidence scores.
  const scoreFields = [
    "skills",
    "projectRelevance",
    "projectOwnership",
    "projectFunctionality",
    "projectVerification",
    "technicalDepth",
    "problemSolving",
    "education",
    "learning",
    "responsibilities",
    "ownership",
    "outcomes",
    "recency"
  ];

  for (const field of scoreFields) {
    analysis.scores[field] = validateScore(
      analysis.scores[field],
      field
    );
  }

  // 11. Validate individual projects.
  analysis.projects = analysis.projects.map((project, index) => {
    if (!project || typeof project !== "object") {
      throw new Error(
        `Invalid project at position ${index + 1}`
      );
    }

    return {
      projectName: String(
        project.projectName || "Unnamed Project"
      ),

      relevance: validateScore(
        project.relevance,
        "project relevance"
      ),

      ownership: validateScore(
        project.ownership,
        "project ownership"
      ),

      functionality: validateScore(
        project.functionality,
        "project functionality"
      ),

      verification: validateScore(
        project.verification,
        "project verification"
      ),

      evidence: Array.isArray(project.evidence)
        ? project.evidence.map(item => String(item))
        : []
    };
  });

  // 12. Validate confidence.
  analysis.confidence = validateScore(
    analysis.confidence,
    "confidence"
  );

  // 13. Validate limitations.
  if (!Array.isArray(analysis.limitations)) {
    analysis.limitations = [];
  }

  // 14. Return analysis to ranking service.
  return {
    applicationId,
    jobId: job._id,
    applicantId: application.applicant,
    resumeId: resume.resumeId,
    jobDetails,
    analysis
  };
}

module.exports = {
  analyzeResume
};
