import { sendOTPEmail } from "./services/email.service.js";

try {
    const response = await sendOTPEmail(
        "your-test-email@gmail.com",
        "123456"
    );

    console.log("Email sent successfully!");
    console.log(response.messageId);

} catch (error) {
    console.log("Email sending failed:", error.message);
}