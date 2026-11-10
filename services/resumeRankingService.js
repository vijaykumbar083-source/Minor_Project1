
const ResumeRanking = require("../models/resumeRanking");

const { analyzeResume } = require("./resumeAnalysisService");

const {
  calculateRankingScore
} = require("./rankingScoreService");


function toStringArray(items = []) {
  return items.map(item =>
    typeof item === "string"
      ? item
      : JSON.stringify(item)
  );
}


async function rankApplication(applicationId) {
  // Step 1: Analyse the resume using Gemini AI
  const result = await analyzeResume(applicationId);

  // Step 2: Select the scoring model using job experience level
  const level = result.jobDetails.experienceLevel;

  const candidateType =
    level === "Fresher" || level === "Entry-level"
      ? "Fresher"
      : "Experienced";

  // Step 3: Calculate the final score using our fixed formulas
  const ranking = calculateRankingScore(
    result.analysis,
    candidateType
  );

  // Step 4: Get skill analysis from Gemini
  const skillAnalysis =
    result.analysis.skillAnalysis || {};

  // Step 5: Prepare ranking data for MongoDB
  const rankingData = {
    application: result.applicationId,
    job: result.jobId,
    applicant: result.applicantId,

    candidateType: ranking.candidateType,
    algorithm: ranking.algorithm,
    finalScore: ranking.score,

    breakdown: ranking.breakdown,

    skillAnalysis: {
      matched: toStringArray(skillAnalysis.matched),
      equivalent: toStringArray(skillAnalysis.equivalent),
      uncertain: toStringArray(skillAnalysis.uncertain),
      missing: toStringArray(skillAnalysis.missing)
    },

    projectEvidence: [],

    confidence: result.analysis.confidence,

    analysisStatus: "Completed",

    algorithmVersion: "1.0",

    analyzedAt: new Date()
  };

  // Step 6: Save or update ranking in MongoDB
  const savedRanking = await ResumeRanking.findOneAndUpdate(
    { application: result.applicationId },
    { $set: rankingData },
    {
      new: true,
      upsert: true,
      runValidators: true
    }
  );

  return savedRanking;
}


module.exports = {
  rankApplication
};
