
const Resume = require("../models/resumeModel");
//HOME

exports.home = (req, res) => {
    console.log(req.url, req.body);
    res.render("index");
};


//USER DASHBOARD
exports.user_dashboard=(req,res)=>{
    console.log("user_dashboard");
    console.log(req.url,req.body);
    res.render("user/userDashboard", { active: "dashboard" });
}

//MY PROFILE
exports.getProfile = (req, res) => {
    console.log("getProfile");
    console.log(req.url, req.body);
    res.render("user/profile", { active: "profile" });
};

//RESUME
exports.getResume = (req, res) => {
    console.log("getResume");
    console.log(req.url, req.body);
    res.render("user/resume", { active: "resume" });
};

//RESUME BUILDER
exports.getResumeBuilder = (req, res) => {
    console.log("getResumeBuilder");
    console.log(req.url, req.body);
   res.render("user/resume_builder", { active: "resume" });
};

// Load the logged-in user's resume
exports.loadResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      user: req.session.userId
    });

    res.json({ success: true, resume });
  } catch (error) {
    console.error("Load resume error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load resume"
    });
  }
};

// Save or update the logged-in user's resume
exports.saveResume = async (req, res) => {
  try {
    const allowed = [
      "personal",
      "summary",
      "education",
      "skills",
      "experience",
      "projects",
      "certifications"
    ];

    const data = {};

    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) {
        data[key] = req.body[key];
      }
    }

    const resume = await Resume.findOneAndUpdate(
      { user: req.session.userId },
      { $set: data, $setOnInsert: { user: req.session.userId } },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.json({ success: true, resume });
  } catch (error) {
    console.error("Save resume error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to save resume"
    });
  }
};

//JOBS
exports.getJobs = (req, res) => {
    console.log("getJobs");
    console.log(req.url, req.body);
    res.render("user/jobs", { active: "jobs" });
};

//APPLICATIONS
exports.getApplications = (req, res) => {
    console.log("getApplications");
    console.log(req.url, req.body);
    res.render("user/applications", { active: "applications" });
};

//INTERVIEWS
exports.getInterviews = (req, res) => {
    console.log("getInterviews");
    console.log(req.url, req.body);
    res.render("user/interviews", { active: "interviews" });
};