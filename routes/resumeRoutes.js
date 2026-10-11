
const express = require("express");
const router = express.Router();

const { isUser } = require("../middleware/auth");
const resumeController = require("../controller/resumeController");
const resumeUpload = require("../middleware/resumeUpload");

// GET ALL UPLOADED RESUMES
router.get("/", isUser, resumeController.getResumes);

// UPLOAD RESUME
router.post(
    "/",
    isUser,
    resumeUpload.single("resume"),
    resumeController.uploadResume
);

// DOWNLOAD RESUME
router.get("/:id/download", isUser, resumeController.downloadResume);

// DELETE RESUME

router.delete("/:id", isUser, resumeController.deleteResume);


module.exports = router;
