import {body} from "express-validator";

export const createEventValidation = [
    body("title")
        .notEmpty()
        .withMessage("Title is required")
        .isString()
        .withMessage("Title must be string"),

    body("description")
        .optional()
        .isString()
        .withMessage("Description must be a string"),

    body("location")
        .notEmpty()
        .withMessage("Location is required"),

    body("date")
        .notEmpty()
        .withMessage("Date is required")
        .isISO8601()
        .withMessage("Date must be a valid ISO 8601 date (e.g. 2025-11-05)"),

    body("tags")
        .optional()
        .isArray()
        .withMessage("Tags must be an array"),

    body("participants")
        .optional()
        .isArray()
        .withMessage("Participants must be an array"),
]