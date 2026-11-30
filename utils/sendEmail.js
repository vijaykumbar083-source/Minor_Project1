
async function sendEmail(to, subject, html) {
    try {
        const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
        const secret = process.env.GOOGLE_SCRIPT_SECRET;

        if (!scriptUrl || !secret) {
            throw new Error("Google Script environment variables are missing");
        }

        console.log("Sending email through Google Apps Script...");

        const response = await fetch(scriptUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token: secret,
                email: to,
                subject: subject,
                html: html
            }),
            signal: AbortSignal.timeout(30000)
        });

        const resultText = await response.text();
        const result = JSON.parse(resultText);

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Email sending failed");
        }

        console.log("OTP EMAIL SUCCESS:", to);

        return result;

    } catch (error) {
        console.error("OTP EMAIL FAILED:", error.message);
        throw error;
    }
}

module.exports = sendEmail;
