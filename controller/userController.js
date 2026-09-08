
// ================= HOME =================

exports.home = (req, res) => {
    console.log(req.url, req.body);
    res.render("index");
};


// ================= USER DASHBOARD =================
exports.user_dashboard=(req,res)=>{
    console.log("user_dashboard");
    console.log(req.url,req.body);
    res.render("user/userDashboard");
}