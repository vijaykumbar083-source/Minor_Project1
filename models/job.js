
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        // Recruiter who posted the job
        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // Job information
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        department: {
            type: String,
            required: true,
            trim: true
        },

        employmentType: {
            type: String,
            required: true,
            enum: ["Full-time", "Part-time", "Internship", "Contract", "Freelance"]
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        locationType: {
            type: String,
            required: true,
            enum: ["On-site", "Remote", "Hybrid"]
        },

        experienceLevel: {
            type: String,
            required: true,
            enum: ["Fresher", "Entry-level", "Mid-level", "Senior-level"]
        },

        vacancies: {
            type: Number,
            required: true,
            min: 1,
            default: 1
        },

        salary: {
            type: String,
            trim: true,
            default: ""
        },

        priority: {
            type: String,
            enum: ["Normal", "Urgent"],
            default: "Normal"
        },

        applicationDeadline: {
            type: Date,
            required: true
        },

        skills: {
            type: [String],
            required: true,
            validate: {
                validator: function (skills) {
                    return skills.length > 0 &&
                        skills.every(skill => skill.trim().length > 0);
                },
                message: "At least one valid skill is required."
            }
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 10000
        },

        requirements: {
            type: String,
            trim: true,
            default: "",
            maxlength: 5000
        },

        benefits: {
            type: String,
            trim: true,
            default: "",
            maxlength: 3000
        },

        status: {
            type: String,
            enum: ["Open", "Closed", "Draft"],
            default: "Open"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Job", jobSchema);
