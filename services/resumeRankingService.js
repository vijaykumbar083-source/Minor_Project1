
const ResumeRanking = require("../models/resumeRanking");
const Application = require("../models/application");

const { analyzeResume } = require("./resumeAnalysisService");
const { calculateRankingScore } = require("./rankingScoreService");

const STALE_PROCESSING_MINUTES = 10;

async function rankApplication(applicationId) {
  // 1. Find application and its job.
  const application = await Application.findById(applicationId)
    .populate("job", "experienceLevel");

  if (!application) {
    throw new Error("Application not found.");
  }

  if (!application.job || !application.applicant) {
    throw new Error("Application job or applicant is missing.");
  }

  const jobId = application.job._id;
  const applicantId = application.applicant;
  const level = application.job.experienceLevel;

  const candidateType =
    level === "Fresher" || level === "Entry-level"
      ? "Fresher"
      : "Experienced";

  const algorithm =
    candidateType === "Fresher"
      ? "FRESH-PROOF"
      : "AHEAD-Rank";

  // 2. Create ranking record if it does not exist.
  let existingRanking = await ResumeRanking.findOne({
    application: applicationId
  });

  if (!existingRanking) {
    try {
      existingRanking = await ResumeRanking.create({
        application: applicationId,
        job: jobId,
        applicant: applicantId,
        candidateType,
        algorithm,
        analysisStatus: "Pending",
        finalScore: null
      });
    } catch (error) {
      // Handle duplicate creation by another request.
      if (error.code !== 11000) {
        throw error;
      }

      existingRanking = await ResumeRanking.findOne({
        application: applicationId
      });
    }
  }

  if (!existingRanking) {
    throw new Error("Unable to create ranking record.");
  }

  // 3. Keep an already completed ranking.
  if (existingRanking.analysisStatus === "Completed") {
    return existingRanking;
  }

  // 4. Recover stale Processing records.
  const staleTime = new Date(
    Date.now() - STALE_PROCESSING_MINUTES * 60 * 1000
  );

  const claimConditions = {
    application: applicationId,
    $or: [
      {
        analysisStatus: {
          $in: ["Pending", "Failed"]
        }
      },
      {
        analysisStatus: "Processing",
        updatedAt: { $lt: staleTime }
      }
    ]
  };

  // 5. Claim ranking so concurrent requests do not process it together.
  const claimedRanking = await ResumeRanking.findOneAndUpdate(
    claimConditions,
    {
      $set: {
        analysisStatus: "Processing",
        analysisError: "",
        job: jobId,
        applicant: applicantId,
        candidateType,
        algorithm
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!claimedRanking) {
    // Another request may already be processing it.
    return ResumeRanking.findOne({
      application: applicationId
    });
  }

  try {
    // 6. Extract resume evidence using Groq.
    const result = await analyzeResume(applicationId);

    const analysis = result.analysis;

    if (!analysis || !analysis.scores) {
      throw new Error("Resume analysis scores are missing.");
    }

    // 7. Calculate ranking using deterministic Node.js algorithm.
    const ranking = calculateRankingScore(
      analysis,
      candidateType
    );

    const skillAnalysis = analysis.skillAnalysis || {};

    // 8. Prepare project evidence.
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

    // 9. Save successful ranking.
    const savedRanking = await ResumeRanking.findOneAndUpdate(
      {
        application: applicationId,
        analysisStatus: "Processing"
      },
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

    if (!savedRanking) {
      throw new Error(
        "Ranking could not be saved because its processing claim was lost."
      );
    }

    console.log(
      `Ranking completed for application ${applicationId}: ${ranking.score}`
    );

    return savedRanking;

  } catch (error) {
    console.error(
      `Ranking failed for application ${applicationId}:`,
      error.message
    );

    // Only mark the record failed if it is still Processing.
    // Do not overwrite a completed ranking.
    await ResumeRanking.updateOne(
      {
        application: applicationId,
        analysisStatus: "Processing"
      },
      {
        $set: {
          analysisStatus: "Failed",
          analysisError:
            error.message || "Resume analysis failed."
        }
      }
    );

    throw error;
  }
}

module.exports = {
  rankApplication
};
