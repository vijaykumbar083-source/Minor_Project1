
function validateScore(value, fieldName) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 100
  ) {
    throw new Error(`Invalid score for ${fieldName}`);
  }

  return value;
}

function calculateProjectScore(scores) {
  const J = validateScore(scores.projectRelevance, "projectRelevance");
  const O = validateScore(scores.projectOwnership, "projectOwnership");
  const F = validateScore(scores.projectFunctionality, "projectFunctionality");
  const V = validateScore(scores.projectVerification, "projectVerification");

  return (0.40 * J) + (0.25 * O) + (0.20 * F) + (0.15 * V);
}

function calculateFresherScore(scores) {
  const S = validateScore(scores.skills, "skills");
  const P = calculateProjectScore(scores);
  const D = validateScore(scores.technicalDepth, "technicalDepth");
  const R = validateScore(scores.problemSolving, "problemSolving");
  const E = validateScore(scores.education, "education");
  const L = validateScore(scores.learning, "learning");

  const finalScore =
    (0.35 * S) +
    (0.30 * P) +
    (0.15 * D) +
    (0.10 * R) +
    (0.05 * E) +
    (0.05 * L);

  return {
    candidateType: "Fresher",
    algorithm: "FRESH-PROOF",
    score: Number(finalScore.toFixed(2)),
    breakdown: {
      skills: S,
      projects: Number(P.toFixed(2)),
      technicalDepth: D,
      problemSolving: R,
      education: E,
      learning: L
    }
  };
}

function calculateExperiencedScore(scores) {
  const S = validateScore(scores.skills, "skills");
  const R = validateScore(scores.responsibilities, "responsibilities");
  const D = validateScore(scores.technicalDepth, "technicalDepth");
  const O = validateScore(scores.ownership, "ownership");
  const U = validateScore(scores.outcomes, "outcomes");
  const T = validateScore(scores.recency, "recency");

  const finalScore =
    (0.30 * S) +
    (0.25 * R) +
    (0.15 * D) +
    (0.10 * O) +
    (0.10 * U) +
    (0.10 * T);

  return {
    candidateType: "Experienced",
    algorithm: "AHEAD-Rank",
    score: Number(finalScore.toFixed(2)),
    breakdown: {
      skills: S,
      responsibilities: R,
      technicalDepth: D,
      ownership: O,
      outcomes: U,
      recency: T
    }
  };
}

function calculateRankingScore(analysis, candidateType) {
  if (!analysis || !analysis.scores) {
    throw new Error("AI analysis scores are missing.");
  }

  if (candidateType === "Fresher") {
    return calculateFresherScore(analysis.scores);
  }

  if (candidateType === "Experienced") {
    return calculateExperiencedScore(analysis.scores);
  }

  throw new Error("Invalid candidate type.");
}

module.exports = {
  calculateRankingScore,
  calculateProjectScore,
  calculateFresherScore,
  calculateExperiencedScore
};
