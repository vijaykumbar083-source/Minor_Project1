const User = require("../../models/usermodel");
const bcrypt = require("bcrypt");
const { randomInt } = require("crypto");
const sendEmail = require("../../utils/sendEmail");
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

        // CHECK EMAIL VERIFICATION
        if (!user.isEmailVerified) {
            return res.send(`
                <script>
                    alert("Please verify your email first");
                    window.location.href = "/verify_email?email=${encodeURIComponent(user.email)}";
                </script>
            `);
        }

        // CREATE SESSION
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
exports.signup = (req, res) => {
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

        // Generate 6 digit OTP
        const otp = randomInt(100000, 1000000).toString();

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            firstName: firstName,
            lastName: lastName,
            email: cleanEmail,
            password: hashedPassword,
            userType: userType,
            emailVerificationOTP: otp,
            emailVerificationExpires: new Date(Date.now() + 10 * 60 * 1000)
        });
        // Password strength validation
        const hasMinLength = password && password.length >= 8;
        const hasUppercase = /[A-Z]/.test(password);
        const hasLowercase = /[a-z]/.test(password);
        const hasNumber = /[0-9]/.test(password);
        const hasSpecialChar = /[@$!%*?&]/.test(password);

        if (
            !hasMinLength ||
            !hasUppercase ||
            !hasLowercase ||
            !hasNumber ||
            !hasSpecialChar
        ) {
            return res.send(`
        <script>
            alert("Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).");
            window.location.href = "/signup";
        </script>
    `);
        }

        await newUser.save();

        // Send OTP
        await sendEmail(
            cleanEmail,
            "Verify your HireConnect email",
            `Your HireConnect verification OTP is: ${otp}. This OTP is valid for 10 minutes.`
        );

        console.log("User saved successfully");
        console.log("Verification OTP sent");

        return res.redirect(
            `/verify_email?email=${encodeURIComponent(cleanEmail)}`
        );

    } catch (error) {

        console.log("Signup Error:", error);

        if (error.code === 11000) {
            return res.status(400).send("User already exists");
        }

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
