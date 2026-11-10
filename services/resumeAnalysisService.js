
const Application = require("../models/application");
const Job = require("../models/job");

const { extractResumeData } = require("./resumeDataService");
const { generateAIResponse } = require("./geminiService");

function extractJSON(response) {
  const cleaned = response
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Gemini did not return valid JSON.");
  }

  return JSON.parse(cleaned.substring(start, end + 1));
}

async function analyzeResume(applicationId) {
  // 1. Find application and job
  const application = await Application.findById(applicationId);

  if (!application) {
    throw new Error("Application not found.");
  }

  const job = await Job.findById(application.job);

  if (!job) {
    throw new Error("Job not found.");
  }

  // 2. Extract applicant resume
  const resume = await extractResumeData(applicationId);

  // 3. Prepare job information
  const jobDetails = {
    title: job.title,
    experienceLevel: job.experienceLevel,
    skills: job.skills || [],
    description: job.description || "",
    requirements: job.requirements || ""
  };

  // 4. Prepare AI analysis prompt
  const prompt = `
You are a professional resume analysis assistant for HireConnect.

Analyze the candidate's resume against the specific job.

JOB DETAILS:
${JSON.stringify(jobDetails, null, 2)}

CANDIDATE RESUME:
${resume.resumeText}

IMPORTANT RULES:

1. Use only evidence available in the resume.
2. Never invent skills, experience, projects or achievements.
3. Recognize genuine equivalent terminology.

Examples:
- OOP = Object-Oriented Programming.
- JS = JavaScript.
- Mongo DB = MongoDB.
- Express = Express.js.

4. Distinguish equivalent terms from related concepts.

For example:
"Object-oriented programming language" does not prove
that the candidate knows Java or C++.

5. Missing information means "not documented".
Do not assume the candidate lacks that ability.

6. Evaluate projects using:
- Relevance to the job.
- Candidate ownership and contribution.
- Functionality and implementation.
- Testing, verification and measurable outcomes.

7. Evaluate technical depth, problem-solving,
education, learning, responsibilities, ownership,
outcomes and recency using resume evidence.

8. Give scores between 0 and 100.
Do not calculate the final weighted ranking score.

9. Provide short evidence quotations from the resume.
Never fabricate quotations.

RETURN ONLY VALID JSON in this exact structure:

{
  "skillAnalysis": {
    "matched": [
      {
        "requiredSkill": "JavaScript",
        "resumeEvidence": "JavaScript",
        "matchType": "Exact"
      }
    ],
    "equivalent": [
      {
        "requiredSkill": "Object-Oriented Programming",
        "resumeEvidence": "OOP",
        "reason": "Equivalent terminology"
      }
    ],
    "uncertain": [
      {
        "requiredSkill": "Java",
        "resumeEvidence": "Object-oriented programming language",
        "reason": "Related concept but does not prove Java knowledge"
      }
    ],
    "missing": ["Java"]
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
      "projectName": "Project name from resume",
      "evidence": [
        "Actual evidence from resume"
      ]
    }
  ],

  "confidence": 0,

  "limitations": [
    "Information not documented in the resume"
  ]
}

For missing evidence, use 0 for the corresponding score.
Use empty arrays when no evidence exists.
Return no Markdown or explanations outside the JSON.
`;

  // 5. Get AI analysis
  const aiResponse = await generateAIResponse(prompt);

  const analysis = extractJSON(aiResponse);

  // 6. Basic validation
  if (
    !analysis.skillAnalysis ||
    !analysis.scores ||
    !Array.isArray(analysis.projects)
  ) {
    throw new Error("Gemini returned an incomplete analysis.");
  }

  for (const [key, value] of Object.entries(analysis.scores)) {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 100
    ) {
      throw new Error(`Invalid AI score: ${key}`);
    }
  }

  if (
    typeof analysis.confidence !== "number" ||
    analysis.confidence < 0 ||
    analysis.confidence > 100
  ) {
    throw new Error("Invalid AI confidence score.");
  }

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
