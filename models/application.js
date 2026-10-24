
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

// Prevent the same user from applying to the same job twice.
applicationSchema.index(
    { job: 1, applicant: 1 },
    { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);
