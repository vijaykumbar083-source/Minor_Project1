
const CompanyProfile = require("../models/companyProfile");
const Job = require("../models/job");
const Application = require("../models/application");
const Resume = require("../models/resumeModel");
const UploadedResume = require("../models/resume");
const ResumeRanking = require("../models/resumeRanking");
const Interview = require("../models/interview");
const mongoose = require("mongoose");


// =====================================
// RECRUITER DASHBOARD
// =====================================


exports.recruiter_dashboard = async (req, res) => {
    try {
        const recruiterId = req.session.userId;

        const jobs = await Job.find({
            recruiter: recruiterId
        })
            .sort({ createdAt: -1 })
            .lean();

        const applications = await Application.find({
            recruiter: recruiterId
        }).select("status").lean();

        res.render("recruiter/recruiterDashboard", {
            active: "dashboard",
            jobs,
            applications
        });

    } catch (error) {
        console.error("Recruiter dashboard error:", error);
        res.status(500).send("Unable to load recruiter dashboard.");
    }
};



// =====================================
// DELETE JOB + RELATED APPLICATIONS + RANKINGS
// =====================================

exports.delete_job = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {

            // 1. Verify job ownership
            const job = await Job.findOne({
                _id: req.params.id,
                recruiter: req.session.userId
            }).session(session);

            if (!job) {
                const error = new Error(
                    "Job not found or it does not belong to your account."
                );
                error.status = 404;
                throw error;
            }

            // 2. Find all applications belonging to this job
            const applications = await Application.find({
                job: job._id,
                recruiter: req.session.userId
            })
                .select("_id")
                .session(session);

            const applicationIds = applications.map(
                application => application._id
            );

            // 3. Delete rankings related to this job
            await ResumeRanking.deleteMany({
                $or: [
                    { job: job._id },
                    { application: { $in: applicationIds } }
                ]
            }).session(session);

            // 4. Delete all applications belonging to this job
            await Application.deleteMany({
                job: job._id,
                recruiter: req.session.userId
            }).session(session);

            // 5. Delete the job
            await Job.deleteOne({
                _id: job._id,
                recruiter: req.session.userId
            }).session(session);
        });

        return res.redirect(
            "/recruiter_dashboard/manage_jobs?saved=deleted"
        );

    } catch (error) {
        console.error("DELETE JOB ERROR:", error);

        if (error.status === 404) {
            return res.status(404).send(error.message);
        }

        return res.status(500).send(
            "Unable to delete job and its related records."
        );

    } finally {
        await session.endSession();
    }
};



// =====================================
// MANAGE JOBS
// =====================================

exports.manage_jobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            recruiter: req.session.userId
        }).sort({ createdAt: -1 });

        res.render("recruiter/manage_jobs", {
            active: "manage_jobs",
            jobs,
            saved: req.query.saved || false
        });

    } catch (error) {
        console.error("Error loading jobs:", error);
        res.status(500).send("Unable to load jobs.");
    }
};


// =====================================
// EDIT JOB
// =====================================

exports.edit_job = async (req, res) => {
    try {
        const job = await Job.findOne({
            _id: req.params.id,
            recruiter: req.session.userId
        });

        if (!job) {
            return res.status(404).send("Job not found.");
        }

        res.render("recruiter/edit_job", {
            active: "manage_jobs",
            job
        });

    } catch (error) {
        console.error("Error loading job for editing:", error);
        res.status(500).send("Unable to load job for editing.");
    }
};


// =====================================
// UPDATE JOB
// =====================================

exports.update_job = async (req, res) => {
    try {
        const {
            title,
            department,
            employmentType,
            location,
            locationType,
            experienceLevel,
            vacancies,
            salary,
            priority,
            applicationDeadline,
            skills,
            description,
            requirements,
            benefits
        } = req.body;

        const skillsArray = skills
            ? skills.split(",").map(skill => skill.trim()).filter(Boolean)
            : [];

        if (
            !title?.trim() ||
            !department?.trim() ||
            !employmentType ||
            !location?.trim() ||
            !locationType ||
            !experienceLevel ||
            !applicationDeadline ||
            !description?.trim() ||
            skillsArray.length === 0
        ) {
            return res.status(400).send(
                "Please fill in all required fields."
            );
        }

        const deadline = new Date(applicationDeadline);

        if (
            Number.isNaN(deadline.getTime()) ||
            deadline < new Date(new Date().setHours(0, 0, 0, 0))
        ) {
            return res.status(400).send(
                "Please select a valid application deadline."
            );
        }

        const vacancyCount = Number(vacancies);

        if (!Number.isInteger(vacancyCount) || vacancyCount < 1) {
            return res.status(400).send(
                "Vacancies must be at least 1."
            );
        }

        const updatedJob = await Job.findOneAndUpdate(
            {
                _id: req.params.id,
                recruiter: req.session.userId
            },
            {
                $set: {
                    title: title.trim(),
                    department: department.trim(),
                    employmentType,
                    location: location.trim(),
                    locationType,
                    experienceLevel,
                    vacancies: vacancyCount,
                    salary: salary?.trim() || "",
                    priority: priority || "Normal",
                    applicationDeadline: deadline,
                    skills: skillsArray,
                    description: description.trim(),
                    requirements: requirements?.trim() || "",
                    benefits: benefits?.trim() || ""
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedJob) {
            return res.status(404).send("Job not found.");
        }

        return res.redirect(
            "/recruiter_dashboard/manage_jobs?saved=2"
        );

    } catch (error) {
        console.error("Error updating job:", error);
        return res.status(500).send(
            "Unable to update job. Please try again."
        );
    }
};


// =====================================
// POST JOB PAGE
// =====================================

exports.post_job = (req, res) => {
    console.log("post_job");
    console.log(req.url, req.body);

    res.render("recruiter/post_job", {
        active: "manage_jobs"
    });
};


// =====================================
// CREATE JOB
// =====================================

exports.createJob = async (req, res) => {
    try {
        const {
            title,
            department,
            employmentType,
            location,
            locationType,
            experienceLevel,
            vacancies,
            salary,
            priority,
            applicationDeadline,
            skills,
            description,
            requirements,
            benefits
        } = req.body;

        const skillsArray = skills
            ? skills.split(",").map(skill => skill.trim()).filter(Boolean)
            : [];

        if (
            !title?.trim() ||
            !department?.trim() ||
            !employmentType ||
            !location?.trim() ||
            !locationType ||
            !experienceLevel ||
            !applicationDeadline ||
            !description?.trim() ||
            skillsArray.length === 0
        ) {
            return res.status(400).send(
                "Please fill in all required fields."
            );
        }

        const deadline = new Date(applicationDeadline);

        if (
            Number.isNaN(deadline.getTime()) ||
            deadline < new Date(new Date().setHours(0, 0, 0, 0))
        ) {
            return res.status(400).send(
                "Please select a valid application deadline."
            );
        }

        const vacancyCount = Number(vacancies);

        if (!Number.isInteger(vacancyCount) || vacancyCount < 1) {
            return res.status(400).send(
                "Vacancies must be at least 1."
            );
        }

        const newJob = new Job({
            recruiter: req.session.userId,
            title: title.trim(),
            department: department.trim(),
            employmentType,
            location: location.trim(),
            locationType,
            experienceLevel,
            vacancies: vacancyCount,
            salary: salary?.trim() || "",
            priority: priority || "Normal",
            applicationDeadline: deadline,
            skills: skillsArray,
            description: description.trim(),
            requirements: requirements?.trim() || "",
            benefits: benefits?.trim() || "",
            status: "Open"
        });

        await newJob.save();

        return res.redirect(
            "/recruiter_dashboard/manage_jobs?saved=1"
        );

    } catch (error) {
        console.error("Error creating job:", error);
        return res.status(500).send(
            "Unable to publish the job. Please try again."
        );
    }
};


// =====================================
// VIEW APPLICANTS + RESUME RANKINGS
// =====================================


exports.view_applicants = async (req, res) => {
    try {
        const { jobId } = req.query;

        if (!jobId) {
            return res.redirect(
                "/recruiter_dashboard/manage_jobs"
            );
        }

        // Verify that this job belongs to the logged-in recruiter
        const selectedJob = await Job.findOne({
            _id: jobId,
            recruiter: req.session.userId
        }).lean();

        if (!selectedJob) {
            return res.status(404).send("Job not found.");
        }

        // Fetch all applications for this job
        const applications = await Application.find({
            job: selectedJob._id,
            recruiter: req.session.userId
        })
            .populate({
                path: "applicant",
                select: "firstName lastName email"
            })
            .populate({
                path: "job",
                select: "title department location employmentType skills description requirements experienceLevel"
            })
            .populate("resume")
            .lean();

        const validApplications = applications.filter(
            application => application.applicant && application.job
        );

        // Fetch existing rankings
        const rankings = await ResumeRanking.find({
            application: {
                $in: validApplications.map(application => application._id)
            }
        }).lean();

        // Create a map for quick ranking lookup
        const rankingMap = new Map(
            rankings.map(ranking => [
                String(ranking.application),
                ranking
            ])
        );

        // Sort by final score: highest to lowest.
        // Applicants without a completed ranking appear last.
        validApplications.sort((a, b) => {
            const rankingA = rankingMap.get(String(a._id));
            const rankingB = rankingMap.get(String(b._id));

            const scoreA =
                rankingA?.analysisStatus === "Completed"
                    ? rankingA.finalScore
                    : -1;

            const scoreB =
                rankingB?.analysisStatus === "Completed"
                    ? rankingB.finalScore
                    : -1;

            if (scoreB !== scoreA) {
                return scoreB - scoreA;
            }

            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        return res.render("recruiter/view_applicants", {
            active: "applicants",
            applications: validApplications,
            selectedJob,
            rankings,
            error: req.query.error === "1",
            updated: req.query.updated === "1",
            ranked: req.query.ranked === "1",
            rankedAll: req.query.rankedAll === "1",
            rankedCount: Number(req.query.rankedCount || 0),
            failedCount: Number(req.query.failedCount || 0)
        });

    } catch (error) {
        console.error("View applicants error:", error);

        return res.status(500).send(
            "Unable to load applicants."
        );
    }
};



// =====================================
// VIEW APPLICANT RESUME
// =====================================

exports.viewApplicantResume = async (req, res) => {
    try {
        const application = await Application.findOne({
            _id: req.params.id,
            recruiter: req.session.userId
        }).lean();

        if (
            !application ||
            !application.resume ||
            !application.resumeModel
        ) {
            return res.status(404).send(
                "Application or submitted resume not found."
            );
        }

        if (application.resumeModel === "UploadedResume") {
            const uploadedResume = await UploadedResume.findOne({
                _id: application.resume,
                userId: application.applicant
            });

            if (!uploadedResume) {
                return res.status(404).send(
                    "Uploaded resume not found."
                );
            }

            res.setHeader("Content-Type", "application/pdf");

            res.setHeader(
                "Content-Disposition",
                `inline; filename="${String(
                    uploadedResume.fileName || "resume.pdf"
                ).replace(/["\\\r\n]/g, "_")}"`
            );

            return res.send(uploadedResume.resumeData);
        }

        if (application.resumeModel === "Resume") {
            const builderResume = await Resume.findOne({
                _id: application.resume,
                user: application.applicant
            }).lean();

            if (!builderResume) {
                return res.status(404).send(
                    "Builder resume not found."
                );
            }

            return res.render(
                "recruiter/applicant_builder_resume",
                {
                    resume: builderResume
                }
            );
        }

        return res.status(400).send(
            "Unsupported resume type."
        );

    } catch (error) {
        console.error("View applicant resume error:", error);
        return res.status(500).send(
            "Unable to open applicant resume."
        );
    }
};


// =====================================
// UPDATE APPLICATION STATUS
// =====================================

exports.update_application_status = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Applied",
            "Under Review",
            "Shortlisted",
            "Interview Scheduled",
            "Rejected",
            "Selected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).send(
                "Invalid application status."
            );
        }

        const application = await Application.findOne({
            _id: req.params.id,
            recruiter: req.session.userId
        });

        if (!application) {
            return res.status(404).send(
                "Application not found."
            );
        }

        application.status = status;
        await application.save();

        return res.redirect(
            `/recruiter_dashboard/view_applicants?jobId=${application.job}&updated=1`
        );

    } catch (error) {
        console.error("Update application status error:", error);
        return res.status(500).send(
            "Unable to update application status."
        );
    }
};


// =====================================
// RANK APPLICANT
// =====================================


exports.rank_all_applicants = async (req, res) => {
    let jobId = req.params.jobId;

    try {
        const { rankApplication } = require(
            "../services/resumeRankingService"
        );

        // Verify job ownership
        const job = await Job.findOne({
            _id: jobId,
            recruiter: req.session.userId
        });

        if (!job) {
            return res.status(404).send("Job not found.");
        }

        // Get all applications for this job that have resumes
        const applications = await Application.find({
            job: job._id,
            recruiter: req.session.userId,
            resume: { $exists: true, $ne: null }
        }).select("_id");

        if (applications.length === 0) {
            return res.redirect(
                `/recruiter_dashboard/view_applicants?jobId=${jobId}&error=1`
            );
        }

        let rankedCount = 0;
        let failedCount = 0;

        // Rank applications one by one
        for (const application of applications) {
            try {
                await rankApplication(application._id);
                rankedCount++;
            } catch (error) {
                failedCount++;

                console.error(
                    `Ranking failed for application ${application._id}:`,
                    error.message
                );
            }
        }

        return res.redirect(
            `/recruiter_dashboard/view_applicants?jobId=${jobId}&rankedAll=1&rankedCount=${rankedCount}&failedCount=${failedCount}`
        );

    } catch (error) {
        console.error("Rank all applicants error:", error);

        return res.redirect(
            `/recruiter_dashboard/view_applicants?jobId=${jobId}&error=1`
        );
    }
};



// =====================================
// INTERVIEW SCHEDULE
// =====================================


// =====================================
// INTERVIEW SCHEDULE - DISPLAY ALL
// =====================================


// =====================================
// INTERVIEW SCHEDULE - DISPLAY ALL
// =====================================

exports.interview_schedule = async (req, res) => {
    try {

        const interviews = await Interview.find({
            recruiter: req.session.userId
        })
            .populate("applicant", "firstName lastName email")
            .populate("job", "title department")
            .populate("application", "status")
            .sort({ scheduledAt: 1 })
            .lean();

        return res.render("recruiter/interview_schedule", {
            active: "interviews",
            interviews,
            scheduled: req.query.scheduled === "1"
        });

    } catch (error) {

        console.error("Load interviews error:", error);

        return res.status(500).send(
            "Unable to load interviews."
        );

    }
};



// =====================================
// OPEN INTERVIEW SCHEDULING FORM
// =====================================

exports.schedule_interview_form = async (req, res) => {
    try {
        const application = await Application.findOne({
            _id: req.params.applicationId,
            recruiter: req.session.userId
        })
            .populate("applicant", "firstName lastName email")
            .populate("job", "title department")
            .lean();

        if (!application) {
            return res.status(404).send("Application not found.");
        }

        return res.render("recruiter/schedule_interview", {
            active: "applicants",
            application,
            error: null
        });

    } catch (error) {
        console.error("Open interview form error:", error);
        return res.status(500).send("Unable to open interview form.");
    }
};


// =====================================
// SAVE INTERVIEW
// =====================================

exports.schedule_interview = async (req, res) => {
    try {
        const application = await Application.findOne({
            _id: req.params.applicationId,
            recruiter: req.session.userId
        });

        if (!application) {
            return res.status(404).send("Application not found.");
        }

        const {
            round,
            scheduledAt,
            duration,
            mode,
            meetingLink,
            location,
            notes
        } = req.body;

        const interviewDate = new Date(scheduledAt);
        const interviewDuration = Number(duration);

        if (
            !round?.trim() ||
            !scheduledAt ||
            Number.isNaN(interviewDate.getTime()) ||
            interviewDate <= new Date() ||
            !Number.isInteger(interviewDuration) ||
            interviewDuration < 15 ||
            !["Online", "In-person", "Phone"].includes(mode)
        ) {
            return res.status(400).send(
                "Please provide valid interview details. The interview must be scheduled in the future."
            );
        }

        if (mode === "Online" && !meetingLink?.trim()) {
            return res.status(400).send(
                "Please provide an online meeting link."
            );
        }

        if (mode === "In-person" && !location?.trim()) {
            return res.status(400).send(
                "Please provide the interview location."
            );
        }

        const interview = new Interview({
            application: application._id,
            job: application.job,
            applicant: application.applicant,
            recruiter: application.recruiter,
            round: round.trim(),
            scheduledAt: interviewDate,
            duration: interviewDuration,
            mode,
            meetingLink: meetingLink?.trim() || "",
            location: location?.trim() || "",
            notes: notes?.trim() || ""
        });

        await interview.save();

        // Automatically update application status
        application.status = "Interview Scheduled";
        await application.save();

        return res.redirect(
            "/recruiter_dashboard/interview_schedule?scheduled=1"
        );

    } catch (error) {
        console.error("Save interview error:", error);
        return res.status(500).send("Unable to schedule interview.");
    }
};



// =====================================
// COMPANY PROFILE
// =====================================

exports.company_profile = async (req, res) => {
    try {
        const recruiterId = req.session.userId;

        if (!recruiterId) {
            return res.redirect("/login");
        }

        const companyProfile = await CompanyProfile.findOne({
            recruiterId
        }).lean();

        return res.render("recruiter/company_profile", {
            active: "company",
            companyProfile: companyProfile || {},
            saved: req.query.saved === "1",
            errorMessage: null
        });

    } catch (error) {
        console.error("Load company profile error:", error);

        return res.status(500).send(
            "Unable to load company profile."
        );
    }
};


// =====================================
// COMPANY PROFILE - UPDATE
// =====================================

exports.updateCompanyProfile = async (req, res) => {
    try {
        const recruiterId = req.session.userId;

        const {
            companyName,
            industry,
            companySize,
            foundedYear,
            companyLocation,
            contactEmail,
            website,
            linkedin,
            about
        } = req.body || {};

        if (!companyName || !companyName.trim()) {
            return res.redirect(
                "/recruiter_dashboard/company_profile?error=1"
            );
        }

        const profileData = {
            companyName: companyName.trim(),
            industry: industry || "",
            companySize: companySize || undefined,
            foundedYear: foundedYear
                ? Number(foundedYear)
                : undefined,
            companyLocation: companyLocation || "",
            contactEmail: contactEmail || "",
            website: website || "",
            linkedin: linkedin || "",
            about: about || ""
        };

        // Update logo only when a new file is uploaded
        if (req.file) {
            profileData.companyLogo =
                "/uploads/" + req.file.filename;
        }

        await CompanyProfile.findOneAndUpdate(
            { recruiterId },
            {
                $set: profileData,
                $setOnInsert: { recruiterId }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.redirect(
            "/recruiter_dashboard/company_profile?saved=1"
        );

    } catch (error) {
        console.error("Update company profile error:", error);

        return res.redirect(
            "/recruiter_dashboard/company_profile?error=1"
        );
    }
};
//View_Aplicantant _BreakDown

exports.view_ranking_breakdown = async (req, res) => {
    try {
        const application = await Application.findOne({
            _id: req.params.id,
            recruiter: req.session.userId
        })
            .populate("applicant", "firstName lastName email")
            .populate("job", "title department location")
            .lean();

        if (!application) {
            return res.status(404).send("Application not found.");
        }

        const ranking = await ResumeRanking.findOne({
            application: application._id,
            analysisStatus: "Completed"
        }).lean();

        if (!ranking) {
            return res.status(404).send(
                "Completed ranking not found for this applicant."
            );
        }

        return res.render("recruiter/ranking_breakdown", {
            application,
            ranking
        });

    } catch (error) {
        console.error("Ranking breakdown error:", error);

        return res.status(500).send(
            "Unable to load ranking breakdown."
        );
    }
};
