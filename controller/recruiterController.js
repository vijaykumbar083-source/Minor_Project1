
// ================= RECRUITERDASHBOARD  =================
exports.recruiter_dashboard=(req,res)=>{
    console.log("recruiter_dashboard");
    console.log(req.url,req.body);
    res.render("recruiter/recruiterDashboard");
}
