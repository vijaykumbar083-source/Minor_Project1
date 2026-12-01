    const Resume = require("../models/resumeModel");
    const UploadedResume = require("../models/resume");
    const Application = require("../models/application");
    const User = require("../models/usermodel");
    const UserProfile = require("../models/userProfile");
    const ResumeRanking = require("../models/resumeRanking");
const { rankApplication } = require("../services/resumeRankingService");
const Interview = require("../models/interview");
    //HOME

    exports.home = (req, res) => {
        console.log(req.url, req.body);
        res.render("index");
    };


    //USER DASHBOARD
   
exports.user_dashboard = async (req, res) => {
    try {
        const applications = await Application.find({
            applicant: req.session.userId
        })
            .populate("job", "title location")
            .sort({ createdAt: -1 })
            .lean();

        res.render("user/userDashboard", {
            active: "dashboard",
            applications
        });

    } catch (error) {
        console.error("User dashboard error:", error);
        res.status(500).send("Unable to load dashboard.");
    }
};


    //MY PROFILE
    // Display user profile

    exports.getProfile = async (req, res) => {
        try {
            const userId = req.session.userId;

            // Check whether the user is logged in
            if (!userId) {
                return res.redirect("/login");
            }

            // Fetch account details
            const user = await User.findById(userId);

            if (!user) {
                return res.redirect("/login");
            }

            // Fetch profile details from userProfile collection
            let profile = await UserProfile.findOne({ userId });

            // Create a profile if it doesn't exist
            if (!profile) {
                profile = await UserProfile.create({ userId });
            }

            // Render the profile page with all required variables
            return res.render("user/profile", {
                active: "profile",
                user,
                profile,
                saved: req.query.saved === "1"
            });

        } catch (error) {
            console.error("Get profile error:", error);
            return res.status(500).send("Unable to load profile.");
        }
    };



    // Save user profile
    exports.saveProfile = async (req, res) => {
    console.log("Save User Profile");
        try {
            const userId = req.session.userId;

            const {
                headline,
                summary,
                skills,
                degree,
                college,
                graduationYear,
                cgpa,
                preferredRole,
                preferredLocation,
                experienceLevel,
                employmentType,
                github,
                linkedin,
                portfolio
            } = req.body;

            const profileData = {
                headline,
                summary,
                skills: skills
                    ? skills.split(",").map(skill => skill.trim()).filter(Boolean)
                    : [],
                degree,
                college,
                graduationYear: graduationYear || undefined,
                cgpa: cgpa || undefined,
                preferredRole,
                preferredLocation,
                experienceLevel,
                employmentType,
                github,
                linkedin,
                portfolio
            };

            // Save photo path if a new photo was uploaded
            if (req.file) {
                profileData.avatar = "/uploads/profiles/" + req.file.filename;
            }

            await UserProfile.findOneAndUpdate(
                { userId },
                { $set: profileData, $setOnInsert: { userId } },
                { upsert: true, new: true, runValidators: true }
            );

            res.redirect("/profile");

        } catch (error) {
            console.error("Save profile error:", error);
            res.status(500).send("Unable to save profile.");
        }
    };



    //RESUME

    exports.getResume = async (req, res) => {
        try {
            const resumes = await Resume.find({
                userId: req.session.userId
            })
                .select("-resumeData -resumeText")
                .sort({ createdAt: -1 })
                .lean();

            const resume = resumes.length > 0 ? resumes[0] : null;

            res.render("user/resume", {
                resume: resume,
                resumes: resumes
            });
        } catch (error) {
            console.error("Error loading resume page:", error);
            res.status(500).send("Unable to load resume page.");
        }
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
    const Job = require("../models/job");



   
exports.applyJob = async (req, res) => {
    try {
        const userId = req.session.userId;
        const jobId = req.params.id;
        const { resumeId, resumeModel } = req.body;

        if (!userId) {
            return res.redirect("/login");
        }

        const job = await Job.findOne({
            _id: jobId,
            status: "Open",
            applicationDeadline: {
                $gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
        });

        if (!job) {
            return res.status(404).send(
                "This job is no longer available."
            );
        }

        if (String(job.recruiter) === String(userId)) {
            return res.status(403).send(
                "You cannot apply to your own job."
            );
        }

        if (
            !resumeId ||
            !["Resume", "UploadedResume"].includes(resumeModel)
        ) {
            return res.redirect(`/jobs/${jobId}?resumeRequired=1`);
        }

        // Verify that the selected resume belongs to this user.
        let selectedResume;

        if (resumeModel === "Resume") {
            selectedResume = await Resume.findOne({
                _id: resumeId,
                user: userId
            }).select("_id");
        } else {
            selectedResume = await UploadedResume.findOne({
                _id: resumeId,
                userId: userId
            }).select("_id");
        }

        if (!selectedResume) {
            return res.status(400).send(
                "Invalid resume selection. Please select your own resume."
            );
        }

        // Prevent duplicate applications.
        const existingApplication = await Application.findOne({
            job: job._id,
            applicant: userId
        });

        if (existingApplication) {
            return res.redirect("/applications?alreadyApplied=1");
        }

        // 1. Save the application first.
        const application = await Application.create({
            job: job._id,
            applicant: userId,
            recruiter: job.recruiter,
            resume: selectedResume._id,
            resumeModel,
            status: "Applied"
        });

        // 2. Decide the ranking algorithm for this job.
        const candidateType =
            job.experienceLevel === "Fresher" ||
            job.experienceLevel === "Entry-level"
                ? "Fresher"
                : "Experienced";

        const algorithm =
            candidateType === "Fresher"
                ? "FRESH-PROOF"
                : "AHEAD-Rank";

        // 3. Create a Pending ranking record.
        await ResumeRanking.create({
            application: application._id,
            job: job._id,
            applicant: userId,
            candidateType,
            algorithm,
            analysisStatus: "Pending"
        });

        // 4. Start ranking in the background.
        // The application response does not wait for Gemini.
        setImmediate(() => {
            rankApplication(application._id).catch(error => {
                console.error(
                    "Background ranking error:",
                    error.message
                );
            });
        });

        // 5. Return to the applicant immediately.
        return res.redirect("/applications?success=1");

    } catch (error) {
        if (error.code === 11000) {
            return res.redirect("/applications?alreadyApplied=1");
        }

        if (error.name === "CastError") {
            return res.status(400).send("Invalid job or resume ID.");
        }

        console.error("Apply job error:", error);

        return res.status(500).send(
            "Unable to submit your application."
        );
    }
};




    // EXPLORE JOBS
    exports.jobs = async (req, res) => {
    try {
        const search = (req.query.search || "").trim();

        const filter = {
        status: "Open",
        applicationDeadline: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        };

        if (search) {
        filter.$or = [
            { title: { $regex: search, $options: "i" } },
            { department: { $regex: search, $options: "i" } },
            { location: { $regex: search, $options: "i" } },
            { skills: { $regex: search, $options: "i" } }
        ];
        }

        const jobs = await Job.find(filter).sort({ createdAt: -1 });

        res.render("user/jobs", {
        active: "jobs",
        jobs,
        search
        });
    } catch (error) {
        console.error("Error loading jobs:", error);
        res.status(500).send("Unable to load jobs.");
    }
    };


    exports.job_details = async (req, res) => {
        try {
            const job = await Job.findOne({
                _id: req.params.id,
                status: "Open",
                applicationDeadline: {
                    $gte: new Date(new Date().setHours(0, 0, 0, 0))
                }
            });

            if (!job) {
                return res.status(404).send(
                    "Job not found or no longer available."
                );
            }

            let builderResume = null;
            let uploadedResumes = [];

            if (req.session.userId) {
                builderResume = await Resume.findOne({
                    user: req.session.userId
                })
                    .select("personal updatedAt")
                    .lean();

                uploadedResumes = await UploadedResume.find({
                    userId: req.session.userId
                })
                    .select("fileName fileType fileSize source createdAt")
                    .sort({ createdAt: -1 })
                    .lean();
            }

            return res.render("user/job_details", {
                active: "jobs",
                job,
                builderResume,
                uploadedResumes
            });

        } catch (error) {
            console.error("Error loading job details:", error);

            if (error.name === "CastError") {
                return res.status(404).send("Invalid job ID.");
            }

            return res.status(500).send("Unable to load job details.");
        }
    };


    //APPLICATIONS

    /* MY APPLICATIONS */

/* MY APPLICATIONS */
exports.getApplications = async (req, res) => {
    try {
        const userId = req.session.userId;

        // 1. Fetch applications belonging to the logged-in user
        const applications = await Application.find({
            applicant: userId
        })
            .populate({
                path: "job",
                select: "title department location employmentType locationType salary status applicationDeadline"
            })
            .sort({ createdAt: -1 })
            .lean();

        // 2. Get all job IDs from these applications
        const jobIds = [
            ...new Set(
                applications
                    .filter(app => app.job)
                    .map(app => String(app.job._id))
            )
        ];

        // 3. Get application IDs
        const applicationIds = applications.map(app => app._id);

        // 4. Fetch ranking records for this user's applications
        // Your schema field is "application", NOT "applicationId"
        const myRankings = await ResumeRanking.find({
            application: { $in: applicationIds }
        })
            .select("application job finalScore algorithm analysisStatus")
            .lean();

        // 5. Fetch completed rankings for all applicants
        // belonging to the same jobs
        const allJobRankings = await ResumeRanking.find({
            job: { $in: jobIds },
            analysisStatus: "Completed",
            finalScore: { $ne: null }
        })
            .select("application job finalScore algorithm analysisStatus")
            .lean();

        // 6. Group completed rankings by job
        const rankingsByJob = new Map();

        allJobRankings.forEach(ranking => {

            const jobId = String(ranking.job);

            if (!rankingsByJob.has(jobId)) {
                rankingsByJob.set(jobId, []);
            }

            rankingsByJob.get(jobId).push(ranking);

        });

        // 7. Calculate position separately for each job
        const rankingPositions = new Map();

        rankingsByJob.forEach(jobRankings => {

            jobRankings.sort(
                (a, b) => b.finalScore - a.finalScore
            );

            jobRankings.forEach((ranking, index) => {

                rankingPositions.set(
                    String(ranking.application),
                    {
                        position: index + 1,
                        totalApplicants: jobRankings.length
                    }
                );

            });

        });

        // 8. Create a map of the user's ranking records
        const myRankingMap = new Map();

        myRankings.forEach(ranking => {

            myRankingMap.set(
                String(ranking.application),
                ranking
            );

        });

        // 9. Attach ranking details to each application
        applications.forEach(application => {

            const ranking = myRankingMap.get(
                String(application._id)
            );

            if (!ranking) {
                application.ranking = null;
                return;
            }

            const position = rankingPositions.get(
                String(application._id)
            );

            application.ranking = {
                finalScore: ranking.finalScore,
                algorithm: ranking.algorithm,
                analysisStatus: ranking.analysisStatus,

                position: position
                    ? position.position
                    : null,

                totalApplicants: position
                    ? position.totalApplicants
                    : null
            };

        });

        // 10. Render applications page
        return res.render("user/applications", {
            active: "applications",
            applications,
            success: req.query.success === "1",
            alreadyApplied: req.query.alreadyApplied === "1"
        });

    } catch (error) {

        console.error("Get applications error:", error);

        return res.status(500).send(
            "Unable to load applications."
        );
    }
};


    //INTERVIEWS

exports.getInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({
            applicant: req.session.userId,
            status: "Scheduled"
        })
            .populate("job", "title department")
            .populate("recruiter", "firstName lastName")
            .sort({ scheduledAt: 1 })
            .lean();

        res.render("user/interviews", {
            active: "interviews",
            interviews
        });

    } catch (error) {
        console.error("Load job seeker interviews error:", error);
        res.status(500).send("Unable to load interviews.");
    }
};