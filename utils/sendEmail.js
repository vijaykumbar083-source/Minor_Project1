const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({

    service: "gmail",

    auth: {

        user: process.env.EMAIL_USER,

        pass: process.env.EMAIL_PASS

    }

});


async function sendEmail(to, subject, html) {

    const mailOptions = {

        from:
            `"HireAI Platform" <${process.env.EMAIL_USER}>`,

        to: to,

        subject: subject,

        html: html

    };


    await transporter.sendMail(mailOptions);

}


module.exports = sendEmail;