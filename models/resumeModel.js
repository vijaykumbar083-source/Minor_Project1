const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    personal: {
      firstName: String,
      lastName: String,
      title: String,
      email: String,
      phone: String,
      location: String,
      linkedin: String,
      github: String
    },
    summary: String,
    education: [mongoose.Schema.Types.Mixed],
    skills: [String],
    experience: [mongoose.Schema.Types.Mixed],
    projects: [mongoose.Schema.Types.Mixed],
    certifications: [mongoose.Schema.Types.Mixed]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);