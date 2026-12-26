
import { body, validationResult } from "express-validator";

// Common validation error handler
export function validateRequest(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array().map((error) => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
}


// 1. Register Validation
export const registerValidator = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required")
        .bail()
        .isLength({ min: 3, max: 50 })
        .withMessage("Name must be between 3 and 50 characters"),

    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .bail()
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),

    body("password")
        .isString()
        .withMessage("Password must be a string")
        .bail()
        .isLength({ min: 6, max: 50 })
        .withMessage("Password must be between 6 and 50 characters"),

    validateRequest
];


// 2. Login Validation
export const loginValidator = [
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .bail()
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),

    body("password")
        .isString()
        .withMessage("Password is required")
        .bail()
        .notEmpty()
        .withMessage("Password cannot be empty"),

    validateRequest
];


// 3. Verify Email Validation
export const verifyEmailValidator = [
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .bail()
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),

    body("otp")
        .isString()
        .withMessage("OTP must be a string")
        .bail()
        .matches(/^\d{6}$/)
        .withMessage("OTP must contain exactly 6 digits"),

    validateRequest
];


// 4. Resend OTP Validation
export const resendOTPValidator = [
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .bail()
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),

    validateRequest
];
