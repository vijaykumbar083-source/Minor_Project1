
const Application = require("../models/application");

function formatSection(title, value) {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return "";
  }

  if (typeof value === "string") {
    return `${title}:\n${value}`;
  }

  return `${title}:\n${JSON.stringify(value, null, 2)}`;
}

async function extractResumeData(applicationId) {
  const application = await Application.findById(applicationId)
    .populate("resume");

  if (!application) {
    throw new Error("Application not found.");
  }

  if (!application.resume) {
    throw new Error("Resume not found for this application.");
  }

  let resumeData = {};
  let resumeText = "";

  // Uploaded PDF resume
  if (application.resumeModel === "UploadedResume") {
    const resume = application.resume;

    resumeData = {
      source: "upload",
      fileName: resume.fileName,
      skills: [],
      education: [],
      experience: [],
      projects: [],
      certifications: []
    };

    resumeText = resume.resumeText || "";

    if (!resumeText.trim()) {
      throw new Error(
        "No extracted text found in the uploaded PDF resume."
      );
    }
  }

  // Resume Builder resume
  else if (application.resumeModel === "Resume") {
    const resume = application.resume;

    resumeData = {
      source: "builder",
      personal: resume.personal || {},
      summary: resume.summary || "",
      education: resume.education || [],
      skills: resume.skills || [],
      experience: resume.experience || [],
      projects: resume.projects || [],
      certifications: resume.certifications || []
    };

    resumeText = [
      formatSection("Personal Details", resumeData.personal),
      formatSection("Professional Summary", resumeData.summary),
      formatSection("Education", resumeData.education),
      formatSection("Skills", resumeData.skills),
      formatSection("Experience", resumeData.experience),
      formatSection("Projects", resumeData.projects),
      formatSection("Certifications", resumeData.certifications)
    ]
      .filter(Boolean)
      .join("\n\n");

    if (!resumeText.trim()) {
      throw new Error("The Resume Builder resume is empty.");
    }
  }

  else {
    throw new Error("Unsupported resume type.");
  }

  return {
    applicationId: application._id,
    applicantId: application.applicant,
    resumeId: application.resume._id,
    resumeModel: application.resumeModel,
    resumeData,
    resumeText
  };
}

module.exports = {
  extractResumeData
};
