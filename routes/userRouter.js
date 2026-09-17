const express=require('express');
const { isUser } = require("../middleware/auth");
const Controller=require("../controller/userController");

const router=express.Router();

//HOME
router.get("/",Controller.home);

//USER DASHBOARD
router.get("/user_dashboard", isUser, Controller.user_dashboard);

//MY PROFILE
router.get("/profile", isUser, Controller.getProfile);

//RESUME
router.get("/resume", isUser, Controller.getResume);

//RESUME BUILDER
router.get("/builder", isUser, Controller.getResumeBuilder);

//JOBS
router.get("/jobs", isUser, Controller.getJobs);

//APPLICATIONS
router.get("/applications", isUser, Controller.getApplications);

//INTERVIEWS
router.get("/interviews", isUser, Controller.getInterviews);

module.exports=router;