
const CompanyProfile = require("../models/companyProfile");
const Job = require("../models/job");

// RECRUITERDASHBOARD 
exports.recruiter_dashboard=(req,res)=>{
    console.log("recruiter_dashboard");
    console.log(req.url,req.body);
    res.render("recruiter/recruiterDashboard");
}

// MANAGE JOBS
exports.manage_jobs = (req, res) => {
    console.log("manage_jobs");
    console.log(req.url, req.body);
    res.render("recruiter/manage_jobs", { active: "manage_jobs" });
};

// POST JOB
exports.post_job = (req, res) => {
    console.log("post_job");
    console.log(req.url, req.body);
    res.render("recruiter/post_job", { active: "manage_jobs" });
};

// POST JOB - SAVE JOB TO DATABASE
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

        // Convert comma-separated skills into an array
        const skillsArray = skills
            ? skills.split(",").map(skill => skill.trim()).filter(Boolean)
            : [];

        // Validate required fields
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
            return res.status(400).send("Please fill in all required fields.");
        }

        // Validate deadline
        const deadline = new Date(applicationDeadline);

        if (Number.isNaN(deadline.getTime()) ||
            deadline < new Date(new Date().setHours(0, 0, 0, 0))) {
            return res.status(400).send("Please select a valid application deadline.");
        }

        // Save job in MongoDB
        const newJob = new Job({
            recruiter: req.session.userId,
            title: title.trim(),
            department: department.trim(),
            employmentType,
            location: location.trim(),
            locationType,
            experienceLevel,
            vacancies: Number(vacancies),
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

        // Redirect after successful publishing
        return res.redirect("/recruiter_dashboard/manage_jobs?saved=1");

    } catch (error) {
        console.error("Error creating job:", error);
        return res.status(500).send("Unable to publish the job. Please try again.");
    }
};

// VIEW APPLICANTS
exports.view_applicants = (req, res) => {
    console.log("view_applicants");
    console.log(req.url, req.body);
    res.render("recruiter/view_applicants", { active: "applicants" });
};

// INTERVIEW SCHEDULE
exports.interview_schedule = (req, res) => {
    console.log("interview_schedule");
    console.log(req.url, req.body);
    res.render("recruiter/interview_schedule", { active: "interviews" });
};

// COMPANY PROFILE
exports.company_profile = async (req, res) => {
    try {
        const recruiterId = req.session.userId;

        if (!recruiterId) {
            return res.redirect("/login");
        }

        // Find the logged-in recruiter's company profile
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
    exports.updateCompanyProfile = async (req, res) => {
    try {
        console.log("Session:", req.session);
        console.log("Request body:", req.body);
        console.log("Uploaded file:", req.file);

        // Keep your existing save/update logic here

    } catch (error) {
        console.error("Company profile save failed:", error);
        return res.redirect(
            "/recruiter_dashboard/company_profile?error=1"
        );
    }
};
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
            foundedYear: foundedYear ? Number(foundedYear) : undefined,
            companyLocation: companyLocation || "",
            contactEmail: contactEmail || "",
            website: website || "",
            linkedin: linkedin || "",
            about: about || ""
        };

        // Update the logo only when a new file is uploaded.
        if (req.file) {
            profileData.companyLogo = "/uploads/" + req.file.filename;
        }

        await CompanyProfile.findOneAndUpdate(
            { recruiterId },
            {
                $set: profileData,
                $setOnInsert: { recruiterId }
            },
            {
                returnDocument: "after",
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