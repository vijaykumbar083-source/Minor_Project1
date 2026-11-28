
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

//Delete Job
router.post(
  "/delete_job/:id",
  isRecruiter,
  Controller.delete_job
);
//Edit Jobs

router.get("/edit_job/:id", isRecruiter, Controller.edit_job);
router.post("/edit_job/:id", isRecruiter, Controller.update_job);

// VIEW APPLICANTS
router.get("/view_applicants", isRecruiter, Controller.view_applicants);
//Rank applicant
router.post(
    "/rank_all_applicants/:jobId",
    isRecruiter,
    Controller.rank_all_applicants
);
//breakdown

router.get(
    "/ranking_breakdown/:id",
    isRecruiter,
    Controller.view_ranking_breakdown
);

// UPDATE APPLICATION STATUS
router.post(
  "/update_application_status/:id",
  isRecruiter,
  Controller.update_application_status
);

//view Resume

router.get(
    "/applications/:id/resume",
    isRecruiter,
    Controller.viewApplicantResume
);

//INTERVIEW SCHEDULE

// Display all scheduled interviews
router.get(
    "/interview_schedule",
    isRecruiter,
    Controller.interview_schedule
);

// Open interview scheduling form
router.get(
    "/schedule_interview/:applicationId",
    isRecruiter,
    Controller.schedule_interview_form
);

// Save a new interview
router.post(
    "/schedule_interview/:applicationId",
    isRecruiter,
    Controller.schedule_interview
);

// COMPANY PROFILE
router.get("/company_profile", isRecruiter, Controller.company_profile);

router.post(
    "/company_profile/update",
    isRecruiter,
    upload.single("companyLogo"),
    Controller.updateCompanyProfile
);

module.exports = router;
