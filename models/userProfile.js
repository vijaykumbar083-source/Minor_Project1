const mongoose = require("mongoose");

const userProfileSchema = new mongoose.Schema(
  {
    // Link to the existing User document
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },

    // Profile Photo
    avatar: {
      type: String,
      default: ""
    },

    // Professional Information
    headline: {
      type: String,
      trim: true,
      maxlength: 150,
      default: ""
    },

    summary: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },

    skills: {
      type: [String],
      default: []
    },

    // Education
    degree: {
      type: String,
      trim: true,
      default: ""
    },

    college: {
      type: String,
      trim: true,
      default: ""
    },

    graduationYear: {
      type: Number,
      min: 2000,
      max: 2100
    },

    cgpa: {
      type: Number,
      min: 0,
      max: 10
    },

    // Career Preferences
    preferredRole: {
      type: String,
      trim: true,
      default: ""
    },

    preferredLocation: {
      type: String,
      trim: true,
      default: ""
    },

    experienceLevel: {
      type: String,
      enum: ["Fresher", "Intern", "Experienced"],
      default: "Fresher"
    },

    employmentType: {
      type: String,
      enum: ["Internship", "Full-time", "Part-time", "Contract"],
      default: "Internship"
    },

    // Social Links
    github: {
      type: String,
      trim: true,
      default: ""
    },

    linkedin: {
      type: String,
      trim: true,
      default: ""
    },
    

    portfolio: {
      type: String,
      trim: true,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("userProfile", userProfileSchema);