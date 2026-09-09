const express=require("express");
const { isRecruiter } = require("../middleware/auth");
const Controller=require("../controller/recruiterController");

const router=express.Router();

//RECRUITER DASHBOARD
router.get("/", isRecruiter, Controller.recruiter_dashboard);

module.exports = router;
