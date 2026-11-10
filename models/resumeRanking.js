
const mongoose = require("mongoose");

const resumeRankingSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      unique: true,
      index: true
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true
    },

    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    candidateType: {
      type: String,
      enum: ["Fresher", "Experienced"],
      required: true
    },

    algorithm: {
      type: String,
      enum: ["FRESH-PROOF", "AHEAD-Rank"],
      required: true
    },

    // Final calculated resume matching score
    finalScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },

    // Individual component scores
    breakdown: {
      skills: { type: Number, default: 0 },
      projects: { type: Number, default: 0 },
      technicalDepth: { type: Number, default: 0 },
      problemSolving: { type: Number, default: 0 },
      education: { type: Number, default: 0 },
      learning: { type: Number, default: 0 },

      responsibilities: { type: Number, default: 0 },
      ownership: { type: Number, default: 0 },
      outcomes: { type: Number, default: 0 },
      recency: { type: Number, default: 0 }
    },

    // AI-extracted skill comparison
    skillAnalysis: {
      matched: [{ type: String }],
      equivalent: [{ type: String }],
      uncertain: [{ type: String }],
      missing: [{ type: String }]
    },

    // Project evaluation evidence
    projectEvidence: [
      {
        relevance: {
          type: Number,
          min: 0,
          max: 100
        },
        ownership: {
          type: Number,
          min: 0,
          max: 100
        },
        functionality: {
          type: Number,
          min: 0,
          max: 100
        },
        verification: {
          type: Number,
          min: 0,
          max: 100
        },
        evidence: [{ type: String }]
      }
    ],

    // AI analysis confidence
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    analysisStatus: {
      type: String,
      enum: ["Pending", "Completed", "Failed"],
      default: "Pending"
    },

    algorithmVersion: {
      type: String,
      default: "1.0"
    },

    analyzedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "ResumeRanking",
  resumeRankingSchema
);
