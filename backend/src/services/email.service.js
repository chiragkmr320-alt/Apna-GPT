import nodemailer from "nodemailer";
import config from "../config/config.js";


const transporter = nodemailer.createTransport({
    host:"smtp.gmail.com",
    port:465,
    secure:true,
    auth:{
        user:config.EMAIL_USER,
        pass:config.EMAIL_PASS
    }
})

export async function sendOTPEmail(email, otp){
    const mailOptions= {
        from: `"ApnaGPT" <${config.EMAIL_USER}>`,
        to: email,
        subject: "Verify Your ApnaGPT Account",

        text: `Welcome to ApnaGPT!

Your email verification OTP is: ${otp}

This OTP will expire in 5 minutes.

Please do not share this OTP with anyone.`
    };

    const response = await transporter.sendMail(mailOptions);

    return response;
}