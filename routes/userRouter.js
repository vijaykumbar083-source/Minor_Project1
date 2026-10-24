
const express = require("express");
const { isUser } = require("../middleware/auth");
const Controller = require("../controller/userController");
const upload = require("../middleware/upload");

const router = express.Router();

// HOME
router.get("/", Controller.home);

// USER DASHBOARD
router.get("/user_dashboard", isUser, Controller.user_dashboard);

// MY PROFILE
router.get("/profile", isUser, Controller.getProfile);
router.post("/profile",isUser,upload.single("avatar"),Controller.saveProfile);

// RESUME PAGE
router.get("/resume", isUser, Controller.getResume);

// RESUME BUILDER
router.get("/builder", isUser, Controller.getResumeBuilder);
router.get("/api/resume", isUser, Controller.loadResume);
router.put("/api/resume", isUser, Controller.saveResume);

// JOBS
router.get("/jobs", isUser, Controller.jobs);
router.get("/jobs/:id", isUser, Controller.job_details);

// APPLY FOR JOB
router.post("/jobs/:id/apply", isUser, Controller.applyJob);

// APPLICATIONS
router.get("/applications", isUser, Controller.getApplications);

// INTERVIEWS
router.get("/interviews", isUser, Controller.getInterviews);

module.exports = router;
