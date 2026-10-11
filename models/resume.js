const mongoose = require("mongoose");

const uploadedResumeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    fileName: {
        type: String,
        required: true
    },

    fileType: {
        type: String,
        enum: ["pdf"],
        default: "pdf",
        required: true
    },

    fileSize: {
        type: Number,
        required: true
    },

    resumeData: {
        type: Buffer,
        required: true
    },

    resumeText: {
        type: String,
        default: ""
    },

    source: {
        type: String,
        enum: ["upload", "builder"],
        default: "upload"
    },

    // Populated only when resume analysis is implemented.
    atsScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },

    aiReview: {
        strengths: { type: [String], default: [] },
        weaknesses: { type: [String], default: [] },
        missingSkills: { type: [String], default: [] },
        grammar: { type: [String], default: [] },
        projects: { type: [String], default: [] },
        suggestions: { type: [String], default: [] },
        recommendedRoles: { type: [String], default: [] }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("UploadedResume", uploadedResumeSchema);