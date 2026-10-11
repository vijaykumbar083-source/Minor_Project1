const crypto = require("crypto");
const User = require("../../models/usermodel");
const sendEmail = require("../../utils/sendEmail");

// SEND OTP
exports.sendVerificationOTP = async (req, res) => {
    try {
        const email = req.body.email.trim().toLowerCase();

        const user = await User.findOne({ email });

        if (!user) {
            return res.send("User not found");
        }

        if (user.isEmailVerified) {
            return res.send("Email already verified");
        }

        // Generate 6 digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        user.emailVerificationOTP = otp;
        user.emailVerificationExpires = new Date(Date.now() + 10 * 60 * 1000);

        await user.save();

        await sendEmail(
            email,
            "Verify your HireConnect email",
            `Your HireConnect verification OTP is: ${otp}. It is valid for 10 minutes.`
        );

        res.redirect(`/verify_email?email=${encodeURIComponent(email)}`);

    } catch (error) {
        console.log("Email verification error:", error);
        res.send("Something went wrong");
    }
};


// VERIFY OTP
exports.verifyOTP = async (req, res) => {
    try {
        const email = req.body.email.trim().toLowerCase();
        const otp = req.body.otp.trim();

        const user = await User.findOne({ email });

        if (!user) {
            return res.send("User not found");
        }

        if (user.isEmailVerified) {
            return res.send("Email already verified");
        }

        if (
            user.emailVerificationOTP !== otp ||
            !user.emailVerificationExpires ||
            user.emailVerificationExpires < new Date()
        ) {
            return res.send("Invalid or expired OTP");
        }

        user.isEmailVerified = true;
        user.emailVerificationOTP = null;
        user.emailVerificationExpires = null;

        await user.save();

        res.redirect("/login");

    } catch (error) {
        console.log("OTP verification error:", error);
        res.send("Something went wrong");
    }
};