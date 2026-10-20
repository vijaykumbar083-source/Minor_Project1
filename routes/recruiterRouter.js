const express=require("express");
const { isRecruiter } = require("../middleware/auth");
const Controller=require("../controller/recruiterController");
const upload = require("../middleware/upload");

const router=express.Router();

//RECRUITER DASHBOARD
router.get("/", isRecruiter, Controller.recruiter_dashboard);

//MANAGE JOBS
router.get("/manage_jobs", isRecruiter, Controller.manage_jobs);

// POST JOB
router.get("/post_job", isRecruiter, Controller.post_job);
router.post("/post_job", isRecruiter, Controller.createJob);

//VIEW APPLICANTS
router.get("/view_applicants", isRecruiter, Controller.view_applicants);

//INTERVIEW SCHEDULE
router.get("/interview_schedule", isRecruiter, Controller.interview_schedule);

// COMPANY PROFILE
router.get("/company_profile", isRecruiter, Controller.company_profile);

router.post(
    "/company_profile/update",
    isRecruiter,
    upload.single("companyLogo"),
    Controller.updateCompanyProfile
);

module.exports = router;
