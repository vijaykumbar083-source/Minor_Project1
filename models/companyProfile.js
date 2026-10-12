
const mongoose = require("mongoose");

const companyProfileSchema = new mongoose.Schema(
    {
        // Link the company profile to the recruiter
        recruiterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
            index: true
        },
       

        // Company Information
        companyName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        industry: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100
        },

        companySize: {
            type: String,
            enum: [
                "",
                "1-10 Employees",
                "11-50 Employees",
                "51-200 Employees",
                "201-500 Employees",
                "501-1000 Employees",
                "1000+ Employees"
            ],
            default: ""
        },

        foundedYear: {
            type: Number,
            min: 1800,
            max: 2100,
            default: null
        },

        companyLocation: {
            type: String,
            trim: true,
            default: "",
            maxlength: 150
        },

        // Contact Information
        contactEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
            maxlength: 254
        },

        website: {
            type: String,
            trim: true,
            default: "",
            maxlength: 300
        },

        linkedin: {
            type: String,
            trim: true,
            default: "",
            maxlength: 300
        },

        // Company Description
        about: {
            type: String,
            trim: true,
            default: "",
            maxlength: 2000
        },

        // Company Logo URL or uploaded image path
        companyLogo: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "CompanyProfile",
    companyProfileSchema
);
