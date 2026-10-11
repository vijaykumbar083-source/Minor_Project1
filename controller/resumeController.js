const path = require("path");
const { PDFParse } = require("pdf-parse");
const Resume = require("../models/resume");

exports.resumePage = async (req, res) => {
    try {
        const resumes = await Resume.find({
            userId: req.session.userId
        })
            .select("-resumeData -resumeText")
            .sort({ createdAt: -1 })
            .lean();

        const resume = resumes[0] || null;

        res.render("user/resume", { resume, resumes });
    } catch (error) {
        console.error("Resume page error:", error);
        res.status(500).send("Unable to load the resume page.");
    }
};

exports.getResumes = async (req, res) => {
    try {
        const resumes = await Resume.find({
            userId: req.session.userId
        })
            .select("-resumeData -resumeText")
            .sort({ createdAt: -1 })
            .lean();

        res.json(resumes);
    } catch (error) {
        console.error("Get resumes error:", error);
        res.status(500).json({ message: "Unable to load resumes." });
    }
};

exports.uploadResume = async (req, res) => {
    let parser;

    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a PDF resume."
            });
        }

        parser = new PDFParse({ data: req.file.buffer });
        const parsed = await parser.getText();

        const resume = await Resume.create({
            userId: req.session.userId,
            fileName: path.basename(req.file.originalname),
            fileType: "pdf",
            fileSize: req.file.size,
            resumeData: req.file.buffer,
            resumeText: parsed.text || "",
            source: "upload"
        });

        res.status(201).json({
            message: "Resume uploaded successfully.",
            resume: {
                _id: resume._id,
                fileName: resume.fileName,
                fileSize: resume.fileSize,
                createdAt: resume.createdAt,
                atsScore: resume.atsScore,
                aiReview: resume.aiReview
            }
        });
    } catch (error) {
        console.error("Resume upload error:", error);
        res.status(500).json({
            message: "Unable to upload or read this PDF."
        });
    } finally {
        if (parser) {
            await parser.destroy().catch(() => {});
        }
    }
};

exports.downloadResume = async (req, res) => {
    try {
        const resume = await Resume.findOne({
            _id: req.params.id,
            userId: req.session.userId
        }).select("+resumeData");

        if (!resume) {
            return res.status(404).send("Resume not found.");
        }

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${path.basename(resume.fileName).replace(/["\r\n]/g, "_")}"`
        );

        res.send(resume.resumeData);
    } catch (error) {
        console.error("Resume download error:", error);
        res.status(500).send("Unable to download resume.");
    }
};


exports.deleteResume = async (req, res) => {
    try {
        const resume = await Resume.findOneAndDelete({
            _id: req.params.id,
            userId: req.session.userId
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume deleted successfully."
        });
    } catch (error) {
        console.error("Delete resume error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid resume ID."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to delete resume."
        });
    }
};
