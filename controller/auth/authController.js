const User = require("../../models/usermodel");
const bcrypt = require("bcrypt");   

//login
exports.login = (req, res) => {
    console.log("Login")
    res.render("auth/login");
};

// Login
exports.loginPost = async (req, res) => {
    try {

        const { email, password } = req.body;

        
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        
        if (!user) {
            return res.send(`
                <script>
                    alert("Invalid email or password");
                    window.location.href = "/login";
                </script>
            `);
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

    
        if (!isMatch) {
            return res.send(`
                <script>
                    alert("Invalid email or password");
                    window.location.href = "/login";
                </script>
            `);
        }

        
        req.session.userId = user._id;
        req.session.isLoggedIn = true;
        req.session.userType = user.userType;

        
        if (user.userType === "user") {
            return res.redirect("/user_dashboard");
        }

        if (user.userType === "recruiter") {
            return res.redirect("/recruiter_dashboard");
        }

    } catch (error) {

        console.log(error);

        res.status(500).send("Login error");
    }
};


//signup
exports.signup=(req,res)=>{
    console.log("Signup");
    res.render("auth/signup");
}

exports.signupPost = async (req, res) => {
    try {

        const { firstName, lastName, email, password, userType } = req.body;
         const cleanEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(cleanEmail)) {
            return res.send(`
                <script>
                    alert("Please enter a valid email address");
                    window.location.href = "/signup";
                </script>
            `);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            firstName: firstName,
            lastName: lastName,
            email:cleanEmail,
            password: hashedPassword,
            userType: userType
        });

        await newUser.save();

        console.log("User saved successfully");

        return res.send(`
            <script>
                alert("User saved successfully!");
                window.location.href = "/login";
            </script>
        `);

    } catch (error) {

        console.log("Signup Error:", error);

        return res.status(500).send("Error creating user");
    }
};

//logout
exports.logout = (req, res) => {
    console.log("Logout");

    req.session.destroy((err) => {

        if (err) {
            console.log("Logout Error:", err);
            return res.status(500).send("Unable to logout");
        }

        res.clearCookie("connect.sid");

        res.redirect("/");
    });
};
