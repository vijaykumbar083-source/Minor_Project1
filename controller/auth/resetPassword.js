const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const User = require("../../models/usermodel");


exports.resetPasswordPage = async (req, res) => {

    try {

        const { token } = req.params;

        const hashedToken =
            crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");

        const user = await User.findOne({

            resetPasswordToken: hashedToken,

            resetPasswordExpires: {
                $gt: Date.now()
            }

        });


        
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

// RESET PASSWORD


exports.resetPassword = async (req, res) => {

    try {

        const { token } = req.params;

        const {
            password,
            confirmPassword
        } = req.body;


        

        if (!password || !confirmPassword) {

            return res.render(
                "auth/reset_password",
                {
                    token: token,
                    error: "Please enter both passwords."
                }
            );

        }



        if (password !== confirmPassword) {

            return res.render(
                "auth/reset_password",
                {
                    token: token,
                    error: "Passwords do not match."
                }
            );

        }


    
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


        

        const hashedToken =
            crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");


        
        const user = await User.findOne({

            resetPasswordToken: hashedToken,

            resetPasswordExpires: {
                $gt: Date.now()
            }

        });


        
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


      

        const hashedPassword =
            await bcrypt.hash(password, 10);


        user.password = hashedPassword;


        
        user.resetPasswordToken = null;

        user.resetPasswordExpires = null;


        
        await user.save();


        console.log(
            "Password successfully changed for:",
            user.email
        );


        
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