
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function sendEmail(to, subject, html) {
    try {
        console.log("Starting Gmail SMTP connection...");

        const info = await transporter.sendMail({
            from: `"HireConnect" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text: "Please verify your HireConnect account using the OTP in this email.",
            html
        });

        console.log("OTP EMAIL SUCCESS:", info.messageId);
        return info;

    } catch (error) {
        console.error("OTP EMAIL ERROR:", {
            message: error.message,
            code: error.code,
            command: error.command,
            response: error.response
        });

        throw error;
    }
}

module.exports = sendEmail;
