
//HOME

exports.home = (req, res) => {
    console.log(req.url, req.body);
    res.render("index");
};


//USER DASHBOARD
exports.user_dashboard=(req,res)=>{
    console.log("user_dashboard");
    console.log(req.url,req.body);
    res.render("user/userDashboard", { active: "dashboard" });
}

//MY PROFILE
exports.getProfile = (req, res) => {
    console.log("getProfile");
    console.log(req.url, req.body);
    res.render("user/profile", { active: "profile" });
};

//RESUME
exports.getResume = (req, res) => {
    console.log("getResume");
    console.log(req.url, req.body);
    res.render("user/resume", { active: "resume" });
};

//RESUME BUILDER
exports.getResumeBuilder = (req, res) => {
    console.log("getResumeBuilder");
    console.log(req.url, req.body);
   res.render("user/resume_builder", { active: "resume" });
};

//JOBS
exports.getJobs = (req, res) => {
    console.log("getJobs");
    console.log(req.url, req.body);
    res.render("user/jobs", { active: "jobs" });
};

//APPLICATIONS
exports.getApplications = (req, res) => {
    console.log("getApplications");
    console.log(req.url, req.body);
    res.render("user/applications", { active: "applications" });
};

//INTERVIEWS
exports.getInterviews = (req, res) => {
    console.log("getInterviews");
    console.log(req.url, req.body);
    res.render("user/interviews", { active: "interviews" });
};