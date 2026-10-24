
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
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

        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Resume selected by the applicant
        resume: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "resumeModel"
        },

        resumeModel: {
            type: String,
            required: true,
            enum: ["Resume", "UploadedResume"]
        },

        status: {
            type: String,
            enum: [
                "Applied",
                "Under Review",
                "Shortlisted",
                "Interview Scheduled",
                "Rejected",
                "Selected"
            ],
            default: "Applied"
        },

        coverLetter: {
            type: String,
            trim: true,
            maxlength: 3000,
            default: ""
        }
    },
    { timestamps: true }
);

applicationSchema.index(
    { job: 1, applicant: 1 },
    { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);
