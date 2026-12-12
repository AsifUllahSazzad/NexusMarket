import { body } from "express-validator";
import {
  isValidBDPhone,
  normalizePhone,
} from "../services/phoneNumberNormalization.js";

// Reusable validation rules
const nameRegex = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;

const passwordCharacterRegex = /[\d]|[^\p{L}\p{N}\s]/u;

// Buyer Registration Validator
export const buyerRegistrationValidation = [
  // Full name
  body("name")
    .isString()
    .withMessage("Name must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Full name is required.")
    .bail()
    .isLength({ min: 4 })
    .withMessage("Name must be at least 4 characters.")
    .bail()
    .matches(nameRegex)
    .withMessage(
      "Name can only contain letters, spaces, apostrophes, and hyphens.",
    ),

  // Email
  body("email")
    .isString()
    .withMessage("Email must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .bail()
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .bail()
    .normalizeEmail(),

  // Phone
  body("phone")
    .isString()
    .withMessage("Phone must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Enter a valid Bangladesh mobile number.")
    .bail()
    .customSanitizer(normalizePhone)
    .custom(isValidBDPhone)
    .withMessage("Enter a valid Bangladesh mobile number."),

  // Password
  body("password")
    .isString()
    .withMessage("Password must be a string.")
    .bail()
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
    .matches(passwordCharacterRegex)
    .withMessage("Password must contain at least one number or symbol."),

  // Delivery city
  body("deliveryCity")
    .isString()
    .withMessage("Delivery city must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Delivery city is required.")
    .bail()
    .isLength({ min: 3 })
    .withMessage("Delivery city must be at least 3 characters long."),

  // Agreement
  body("agreed")
    .custom((value) => value === true)
    .withMessage("Accept the platform terms and inspection rules to continue."),
];
