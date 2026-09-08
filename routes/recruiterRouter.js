const express=require("express");
const Controller=require("../controller/recruiterController");

const router=express.Router();

// ================= RECRUITER DASHBOARD =================
router.get("/",Controller.recruiter_dashboard);

module.exports = router;
