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

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(cleanEmail)) {
            return res.status(400).send("Please enter a valid email address");
        }

        // Validate password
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
            return res.status(400).send(`
                <script>
                    alert("Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).");
                    window.location.href = "/signup";
                </script>
            `);
        }

        // Check whether email already exists
        let user = await User.findOne({ email: cleanEmail });

        // Verified account already exists
        if (user && user.isEmailVerified) {
            return res.status(400).send(`
                <script>
                    alert("User already exists. Please login.");
                    window.location.href = "/login";
                </script>
            `);
        }

        // Generate a fresh OTP
        const otp = randomInt(100000, 1000000).toString();

        const expiry = new Date(Date.now() + 10 * 60 * 1000);

        if (user && !user.isEmailVerified) {

            // Existing unverified account: update OTP
            user.emailVerificationOTP = otp;
            user.emailVerificationExpires = expiry;

            await user.save();

            console.log("Existing unverified account found. OTP updated.");

        } else {

            // New account
            const hashedPassword = await bcrypt.hash(password, 10);

            user = new User({
                firstName,
                lastName,
                email: cleanEmail,
                password: hashedPassword,
                userType,
                emailVerificationOTP: otp,
                emailVerificationExpires: expiry,
                isEmailVerified: false
            });

            await user.save();

            console.log("New user saved successfully.");
        }

        // Send OTP email
        await sendEmail(
            cleanEmail,
            "Verify your HireConnect email",
            `Hello ${user.firstName},

Your HireConnect verification OTP is: ${otp}

This OTP is valid for 10 minutes.

If you did not request this, please ignore this email.`
        );

        console.log("OTP email sent successfully.");

        return res.redirect(
            `/verify_email?email=${encodeURIComponent(cleanEmail)}`
        );

    } catch (error) {

        console.error("Signup Error:", error);

        if (error.code === 11000) {
            return res.status(400).send("User already exists. Please login.");
        }

        return res.status(500).send(
            "Unable to send verification OTP. Please try again."
        );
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
