
import { body, validationResult } from "express-validator";

/**
 * Rules for sending a message.
 */
export const sendMessageValidator = [
    body("content")
        .exists()
        .withMessage("Message content is required")
        .bail()
        .isString()
        .withMessage("Message content must be a string")
        .bail()
        .custom((value) => value.trim().length > 0)
        .withMessage("Message content cannot be empty"),

    body("conversation")
        .optional({ values: "null" })
        .isMongoId()
        .withMessage("Conversation must be a valid id")

    
];

/**
 * Middleware to handle validation errors.
 */
export const validateRequest = (req, res, next) => {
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
};
