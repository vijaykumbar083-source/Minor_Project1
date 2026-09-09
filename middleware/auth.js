//USER AUTHENTICATION

exports.isUser = (req, res, next) => {

    console.log("isUser ");

    console.log("Session:", req.session);
    if (!req.session || !req.session.isLoggedIn) {
        console.log("User is NOT logged in");
        return res.redirect("/login");
    }

    
    if (req.session.userType !== "user") {
        console.log("User type is not user");
        return res.status(403).send("Access Denied");
    }

    console.log("User authenticated successfully");

    next();
};


//RECRUITER AUTHENTICATION

exports.isRecruiter = (req, res, next) => {

    console.log("isRecruiter ");

    if (!req.session || !req.session.isLoggedIn) {
        return res.redirect("/login");
    }

    if (req.session.userType !== "recruiter") {
        return res.status(403).send("Access Denied");
    }

    next();
};