const crypto = require("crypto");

const User = require("../../models/usermodel");
const sendEmail = require("../../utils/sendEmail");


// =====================================================
// FORGOT PASSWORD
// =====================================================

exports.forgotPassword = async (req, res) => {

    try {

        const email = req.body.email
            .trim()
            .toLowerCase();

        console.log("Forgot password request:", email);


        // Find user
        const user = await User.findOne({
            email: email
        });


        // Do not reveal whether email exists
        if (!user) {

            return res.render("auth/forgot_password", {

                error: null,

                success:
                    "If this email is registered, a reset link has been sent."

            });

        }


        // =================================================
        // Generate reset token
        // =================================================

        const resetToken =
            crypto.randomBytes(32).toString("hex");


        // Hash token before saving
        const hashedToken =
            crypto
                .createHash("sha256")
                .update(resetToken)
                .digest("hex");


        // Save token
        user.resetPasswordToken = hashedToken;


        // Token expires after 15 minutes
        user.resetPasswordExpires =
            new Date(Date.now() + 15 * 60 * 1000);


        await user.save();


        // =================================================
        // Reset URL
        // =================================================

        const resetLink =
            `http://localhost:3001/reset_password/${resetToken}`;


        // =================================================
        // Send Email
        // =================================================

        await sendEmail(

            user.email,

            "HireAI - Reset Password",

            `
            <div style="
                font-family: Arial, sans-serif;
                max-width: 600px;
                margin: auto;
                padding: 30px;
                border: 1px solid #ddd;
                border-radius: 10px;
            ">

                <h2>Reset Your HireAI Password</h2>

                <p>
                    We received a request to reset your password.
                </p>

                <p>
                    Click the button below to create a new password:
                </p>

                <a
                    href="${resetLink}"
                    style="
                        display: inline-block;
                        padding: 12px 25px;
                        background: #2563eb;
                        color: white;
                        text-decoration: none;
                        border-radius: 6px;
                        margin: 15px 0;
                    "
                >
                    Reset Password
                </a>

                <p>
                    This link will expire in
                    <strong>15 minutes</strong>.
                </p>

                <p>
                    If you did not request a password reset,
                    you can safely ignore this email.
                </p>

                <hr>

                <p style="
                    font-size: 12px;
                    color: #777;
                ">
                    HireAI Platform
                </p>

            </div>
            `
        );


        console.log(
            "Reset email sent to:",
            user.email
        );


        // =================================================
        // Success
        // =================================================

        res.render("auth/forgot_password", {

            error: null,

            success:
                "Password reset link has been sent to your email."

        });


    } catch (error) {

        console.error(
            "Forgot Password Error:",
            error
        );


        res.render("auth/forgot_password", {

            error:
                "Unable to send reset email. Please try again.",

            success: null

        });

    }

};