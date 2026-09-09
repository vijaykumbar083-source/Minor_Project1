const User = require("../models/usermodel");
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

        // Find user
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        // User not found
        if (!user) {
            return res.send(`
                <script>
                    alert("Invalid email or password");
                    window.location.href = "/login";
                </script>
            `);
        }

        // Check password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        // Wrong password
        if (!isMatch) {
            return res.send(`
                <script>
                    alert("Invalid email or password");
                    window.location.href = "/login";
                </script>
            `);
        }

        // Create session
        req.session.userId = user._id;
        req.session.isLoggedIn = true;
        req.session.userType = user.userType;

        // Redirect based on account type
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
        
        const {
            firstName,
            lastName,
            email,
            password,
            userType
        } = req.body;

        // Hash password before saving
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const newUser = new User({
            firstName: firstName,
            lastName: lastName,
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            userType: userType
        });

        await newUser.save();
        res.send(`
            <script>
                alert("User saved successfully!");
                window.location.href = "/login";
            </script>
        `);

        console.log("User saved successfully");

        res.redirect("/login");

    } catch (error) {

        console.log(error);
        res.status(500).send("Error creating user");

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
