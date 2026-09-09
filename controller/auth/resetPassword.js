const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const User = require("../../models/usermodel");


// =====================================================
// SHOW RESET PASSWORD PAGE
// =====================================================

exports.resetPasswordPage = async (req, res) => {

    try {

        const { token } = req.params;


        // Hash token from URL
        const hashedToken =
            crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");


        // Find user with valid token
        const user = await User.findOne({

            resetPasswordToken: hashedToken,

            resetPasswordExpires: {
                $gt: Date.now()
            }

        });


        // Invalid / expired token
        if (!user) {

            return res.send(`
                <h2>Invalid or Expired Link</h2>

                <p>
                    Please request a new password reset link.
                </p>

                <a href="/forgot_password">
                    Request New Link
                </a>
            `);

        }


        // Show reset page
        res.render("auth/reset_password", {

            token: token,

            error: null

        });


    } catch (error) {

        console.error(
            "Reset Page Error:",
            error
        );

        res.send("Something went wrong.");

    }

};


// =====================================================
// RESET PASSWORD
// =====================================================

exports.resetPassword = async (req, res) => {

    try {

        const { token } = req.params;

        const {
            password,
            confirmPassword
        } = req.body;


        // =================================================
        // Validate password
        // =================================================

        if (!password || !confirmPassword) {

            return res.render(
                "auth/reset_password",
                {
                    token: token,
                    error: "Please enter both passwords."
                }
            );

        }


        // Password match
        if (password !== confirmPassword) {

            return res.render(
                "auth/reset_password",
                {
                    token: token,
                    error: "Passwords do not match."
                }
            );

        }


        // Minimum length
        if (password.length < 6) {

            return res.render(
                "auth/reset_password",
                {
                    token: token,
                    error:
                        "Password must contain at least 6 characters."
                }
            );

        }


        // =================================================
        // Hash token
        // =================================================

        const hashedToken =
            crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");


        // Find valid user
        const user = await User.findOne({

            resetPasswordToken: hashedToken,

            resetPasswordExpires: {
                $gt: Date.now()
            }

        });


        // Token invalid / expired
        if (!user) {

            return res.send(`
                <h2>Invalid or Expired Link</h2>

                <p>
                    Please request a new password reset link.
                </p>

                <a href="/forgot_password">
                    Request New Link
                </a>
            `);

        }


        // =================================================
        // Hash new password
        // =================================================

        const hashedPassword =
            await bcrypt.hash(password, 10);


        user.password = hashedPassword;


        // Delete reset token
        user.resetPasswordToken = null;

        user.resetPasswordExpires = null;


        // Save user
        await user.save();


        console.log(
            "Password successfully changed for:",
            user.email
        );


        // Redirect login
        res.redirect("/login");


    } catch (error) {

        console.error(
            "Reset Password Error:",
            error
        );

        res.status(500).send(
            "Unable to reset password."
        );

    }

};