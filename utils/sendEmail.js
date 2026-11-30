
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Verify Gmail SMTP connection
transporter.verify((error, success) => {
    if (error) {
        console.error("Email Configuration Error:", error.message);
    } else {
        console.log("Gmail SMTP Server Ready");
    }
});

async function sendEmail(to, subject, html) {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            throw new Error("EMAIL_USER or EMAIL_PASS is missing");
        }

        const mailOptions = {
            from: `"HireConnect" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text: html,
            html: html
        };

        // Diagnostic logs
        console.log("OTP EMAIL DEBUG");
        console.log("EMAIL_USER exists:", !!process.env.EMAIL_USER);
        console.log("EMAIL_PASS exists:", !!process.env.EMAIL_PASS);
        console.log("Sending OTP to:", to);

        const info = await transporter.sendMail(mailOptions);

        console.log("OTP EMAIL SUCCESS:", info.messageId);

        return info;

    } catch (error) {
        console.error("OTP Email Sending Failed:", error.message);
        throw error;
    }
}

module.exports = sendEmail;
