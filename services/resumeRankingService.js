
const ResumeRanking = require("../models/resumeRanking");

const { analyzeResume } = require("./resumeAnalysisService");

const {
  calculateRankingScore
} = require("./rankingScoreService");

async function rankApplication(applicationId) {
  // 1. Analyse the resume against the job
  const result = await analyzeResume(applicationId);

  // 2. Select the ranking algorithm based on job experience level
  const level = result.jobDetails.experienceLevel;

  const candidateType =
    level === "Fresher" || level === "Entry-level"
      ? "Fresher"
      : "Experienced";

  // 3. Calculate the final weighted score
  const ranking = calculateRankingScore(
    result.analysis,
    candidateType
  );

  // 4. Get the AI analysis
  const analysis = result.analysis;
  const skillAnalysis = analysis.skillAnalysis || {};

  // 5. Store project evaluation evidence
  const projectEvidence = (analysis.projects || []).map(project => ({
    projectName: project.projectName || "Unnamed Project",
    relevance: project.relevance ?? 0,
    ownership: project.ownership ?? 0,
    functionality: project.functionality ?? 0,
    verification: project.verification ?? 0,
    evidence: Array.isArray(project.evidence)
      ? project.evidence
      : []
  }));

  // 6. Prepare database document
  const rankingData = {
    application: result.applicationId,
    job: result.jobId,
    applicant: result.applicantId,

    candidateType: ranking.candidateType,
    algorithm: ranking.algorithm,

    // Keep this field consistent with the schema
    finalScore: ranking.score,

    breakdown: ranking.breakdown,

    // Preserve structured skill objects
    skillAnalysis: {
      matched: skillAnalysis.matched || [],
      equivalent: skillAnalysis.equivalent || [],
      uncertain: skillAnalysis.uncertain || [],
      missing: skillAnalysis.missing || []
    },

    // Save actual project data
    projectEvidence,

    confidence: analysis.confidence || 0,

    analysisStatus: "Completed",

    algorithmVersion: "1.0",

    analyzedAt: new Date()
  };

  // 7. Save or update ranking
  const savedRanking = await ResumeRanking.findOneAndUpdate(
    { application: result.applicationId },
    { $set: rankingData },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  return savedRanking;
}

module.exports = {
  rankApplication
};
