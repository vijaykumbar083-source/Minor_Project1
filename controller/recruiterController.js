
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
exports.company_profile = (req, res) => {
    console.log("company_profile");
    console.log(req.url, req.body);
    res.render("recruiter/company_profile", { active: "company" });
};