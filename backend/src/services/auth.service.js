import { sendOTPEmail } from "./email.service.js";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";

import { generateOTP,hashOTP,compareOTP} from "../utils/otp.js";

import {generateAccessToken,generateRefreshToken,verifyRefreshToken} from "../utils/token.js";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);


// Helper: Generate tokens and save refresh token
async function createUserTokens(user) {

    const accessToken = generateAccessToken(user._id.toString());

    const refreshToken = generateRefreshToken(user._id.toString());

    // Store raw refresh token in database
    user.refreshToken = refreshToken;

    await user.save();

    return {
        accessToken,
        refreshToken
    };
}


// 1. REGISTER USER
export async function registerUser({ name, email, password }) {

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new AppError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const otp = generateOTP();
    const hashedOtp = hashOTP(otp);

    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        isEmailVerified: false,
        emailVerificationCode: hashedOtp,
        emailVerificationExpiresAt: otpExpiry,
        emailOtpAttempts: 0
    });

    // Nodemailer will be integrated later
    try {
    await sendOTPEmail(email, otp);
} catch (error) {
    throw new AppError(
        "Unable to send verification email. Please try again.",
        502
    );
}

    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified
        },
        otp // Development testing only
    };
}


// 2. VERIFY EMAIL OTP
export async function verifyEmailOTP({ email, otp }) {

    const user = await User.findOne({ email }).select(
        "+emailVerificationCode +emailVerificationExpiresAt"
    );

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (user.isEmailVerified) {
        throw new AppError("Email already verified", 400);
    }

    if (
        !user.emailVerificationCode ||
        !user.emailVerificationExpiresAt ||
        user.emailVerificationExpiresAt < new Date()
    ) {
        throw new AppError("OTP expired or invalid", 400);
    }

    if (user.emailOtpAttempts >= 5) {
    user.emailVerificationCode = undefined;
    user.emailVerificationExpiresAt = undefined;

    await user.save();

    throw new AppError("Too many attempts...", 429);
}

    const isValidOTP = compareOTP(
        otp,
        user.emailVerificationCode
    );

    if (!isValidOTP) {
        user.emailOtpAttempts += 1;
        await user.save();

        throw new AppError("Invalid OTP", 400);
    }

    // Verify email
    user.isEmailVerified = true;
    user.emailVerificationCode = undefined;
    user.emailVerificationExpiresAt = undefined;
    user.emailOtpAttempts = 0;

    // Generate and save tokens after verification
    const tokens = await createUserTokens(user);

    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified
        },
        ...tokens
    };
}


// 3. LOGIN USER
export async function loginUser({ email, password }) {

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    if (!user.isEmailVerified) {
        throw new AppError("Please verify your email first", 403);
    }

    if (!user.password) {
        throw new AppError("Please login using Google", 400);
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401);
    }

    const tokens = await createUserTokens(user);

    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email
        },
        ...tokens
    };
}


// 4. RESEND OTP
export async function resendOTP({ email }) {

    const user = await User.findOne({ email });

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (user.isEmailVerified) {
        throw new AppError("Email already verified", 400);
    }

    const otp = generateOTP();
    const hashedOtp = hashOTP(otp);

    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    user.emailVerificationCode = hashedOtp;
    user.emailVerificationExpiresAt = otpExpiry;
    user.emailOtpAttempts = 0;

    await user.save();

    // Nodemailer will be integrated later
    try {
    await sendOTPEmail(email, otp);
} catch (error) {
    throw new AppError(
        "Unable to send verification email. Please try again.",
        502
    );
}

    return {
        message: "Verification OTP sent successfully",
        otp // Development testing only
    };
}


// 5. REFRESH ACCESS TOKEN
export async function refreshAccessToken(refreshToken) {

    if (!refreshToken) {
        throw new AppError("Refresh token is required", 401);
    }

    let decoded;

    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
        throw new AppError("Invalid or expired refresh token", 401);
    }

    const user = await User.findById(decoded.userId)
        .select("+refreshToken");

    if (!user || user.refreshToken !== refreshToken) {
        throw new AppError("Invalid refresh token", 401);
    }

    // Rotate both tokens
    const tokens = await createUserTokens(user);

    return tokens;
}


// 6. LOGOUT USER
export async function logoutUser(userId) {

    const user = await User.findById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    // Invalidate refresh token in database
    user.refreshToken = null;

    await user.save();

    return {
        message: "Logout successful"
    };
}

export async function getMe(userId){
    const user = await User.findById(userId) .select("-password -refreshToken");
    if (!user) {
        throw new AppError("User not found", 404);
    }
    return user;
}

// 7. GOOGLE LOGIN
export async function googleLogin(idToken) {
    if (!idToken) {
        throw new AppError("Google ID token is required", 400);
    }

    let ticket;

    try {
        ticket = await googleClient.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID
        });
    } catch (error) {
        throw new AppError("Invalid Google token", 401);
    }

    const payload = ticket.getPayload();

    if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
        throw new AppError("Google account email is not verified", 401);
    }

    const googleId = payload.sub;
    const email = payload.email.toLowerCase();
    const name = payload.name || email.split("@")[0];

    let user = await User.findOne({ googleId });

    if (!user) {
        user = await User.findOne({ email });

        if (user) {
            // Do not automatically link an existing password account.
            throw new AppError(
                "An account with this email already exists. Please login using your existing method.",
                409
            );
        }

        user = await User.create({
            name,
            email,
            googleId,
            isEmailVerified: true
        });
    }

    const tokens = await createUserTokens(user);

    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified
        },
        ...tokens
    };
}