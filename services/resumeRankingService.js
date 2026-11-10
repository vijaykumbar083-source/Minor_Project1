
const ResumeRanking = require("../models/resumeRanking");
const { analyzeResume } = require("./resumeAnalysisService");
const { calculateRankingScore } = require("./rankingScoreService");

async function rankApplication(applicationId) {
  // Claim the ranking record so two requests cannot process it together.
  const claimedRanking = await ResumeRanking.findOneAndUpdate(
    {
      application: applicationId,
      analysisStatus: { $in: ["Pending", "Failed"] }
    },
    {
      $set: {
        analysisStatus: "Processing",
        analysisError: ""
      }
    },
    {
      new: true
    }
  );

  // No Pending/Failed record means it may already be processing or completed.
  if (!claimedRanking) {
    return ResumeRanking.findOne({ application: applicationId });
  }

  try {
    // 1. Analyze resume against the job.
    const result = await analyzeResume(applicationId);

    // 2. Select the algorithm based on job experience level.
    const level = result.jobDetails.experienceLevel;

    const candidateType =
      level === "Fresher" || level === "Entry-level"
        ? "Fresher"
        : "Experienced";

    // 3. Calculate the final score using Node.js.
    const ranking = calculateRankingScore(
      result.analysis,
      candidateType
    );

    const analysis = result.analysis;
    const skillAnalysis = analysis.skillAnalysis || {};

    // 4. Prepare project evidence.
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

    // 5. Save completed ranking.
    const savedRanking = await ResumeRanking.findOneAndUpdate(
      { application: result.applicationId },
      {
        $set: {
          job: result.jobId,
          applicant: result.applicantId,
          candidateType: ranking.candidateType,
          algorithm: ranking.algorithm,
          finalScore: ranking.score,
          breakdown: ranking.breakdown,

          skillAnalysis: {
            matched: skillAnalysis.matched || [],
            equivalent: skillAnalysis.equivalent || [],
            uncertain: skillAnalysis.uncertain || [],
            missing: skillAnalysis.missing || []
          },

          projectEvidence,
          confidence: analysis.confidence || 0,
          analysisStatus: "Completed",
          analysisError: "",
          algorithmVersion: "1.0",
          analyzedAt: new Date()
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    return savedRanking;

  } catch (error) {
    console.error(
      `Ranking failed for application ${applicationId}:`,
      error
    );

    await ResumeRanking.findOneAndUpdate(
      { application: applicationId },
      {
        $set: {
          analysisStatus: "Failed",
          analysisError: error.message || "Resume analysis failed."
        }
      }
    );

    throw error;
  }
}

module.exports = {
  rankApplication
};
