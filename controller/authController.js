exports.login = (req, res) => {
    console.log("Login")
    res.render("auth/login");
};

exports.signup=(req,res)=>{
    console.log("Signup");
    res.render("auth/signup");
}