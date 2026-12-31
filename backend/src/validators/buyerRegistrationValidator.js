import { body } from "express-validator";
import {
  isValidBDPhone,
  normalizePhone,
} from "../services/phoneNumberNormalization.js";

const nameRegex = /^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/;
const passwordNumberSymbolRegex = /[\d\W_]/;

// Buyer Registration Validator
export const buyerRegistrationValidation = [
  // Full name
  body("fullName")
    .isString()
    .withMessage("Name must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Full legal name is required.")
    .bail()
    .isLength({ min: 4, max: 150 })
    .withMessage("Name must be between 4 and 150 characters.")
    .bail()
    .matches(nameRegex)
    .withMessage(
      "Name can only contain letters, spaces, apostrophes, and hyphens.",
    ),

  // Email
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .bail()
    .isLength({ max: 200 })
    .withMessage("Email is too long.")
    .bail()
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .bail()
    .customSanitizer((value) => value.toLowerCase()),

  // Bangladesh Mobile Number
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required.")
    .bail()
    .customSanitizer(normalizePhone)
    .custom(isValidBDPhone)
    .withMessage("Enter a valid Bangladesh mobile number."),

  // Password
  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long.")
    .bail()
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter.")
    .bail()
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter.")
    .bail()
    .matches(passwordNumberSymbolRegex)
    .withMessage("Password must contain at least one number or symbol.")
    .bail()
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("Password is too long."),

  // Confirm Password
  body("confirmPassword")
    .notEmpty()
    .withMessage("Please confirm your password.")
    .bail()
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match."),

  // Delivery city
  body("deliveryCity")
    .trim()
    .notEmpty()
    .withMessage("Delivery city is required."),

  body("streetAddress")
    .optional({ values: "falsy" }) // skips "", null, undefined (also 0 and false)
    .isString()
    .withMessage("Street address must be a string")
    .bail()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Street address must be between 3 and 200 characters"),

  // Agreement
  body("agreed")
    .custom((value) => value === true)
    .withMessage("Accept the platform terms and inspection rules to continue."),
];
