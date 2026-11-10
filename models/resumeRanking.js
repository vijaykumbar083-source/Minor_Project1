
const mongoose = require("mongoose");

const projectEvidenceSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      default: "Unnamed Project"
    },
    relevance: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    ownership: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    functionality: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    verification: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    evidence: {
      type: [String],
      default: []
    }
  },
  { _id: false }
);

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
    // Score is empty until analysis is completed.
    finalScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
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
    skillAnalysis: {
      matched: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
      },
      equivalent: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
      },
      uncertain: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
      },
      missing: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
      }
    },
    projectEvidence: {
      type: [projectEvidenceSchema],
      default: []
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    analysisStatus: {
      type: String,
      enum: ["Pending", "Processing", "Completed", "Failed"],
      default: "Pending",
      index: true
    },
    analysisError: {
      type: String,
      default: ""
    },
    algorithmVersion: {
      type: String,
      default: "1.0"
    },
    analyzedAt: {
      type: Date,
      default: null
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
