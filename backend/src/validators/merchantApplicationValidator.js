import { body } from "express-validator";
import {
  isValidBDPhone,
  normalizePhone,
} from "../services/phoneNumberNormalization.js";

const nameRegex = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;

const passwordCharacterRegex = /[\d]|[^\p{L}\p{N}\s]/u;

const validSellerTypes = [
  "retailer",
  "wholesaler",
  "manufacturer",
  "brand_owner",
  "distributor",
  "importer",
  "other",
];

// Merchant Registration Validator
export const merchantApplicationValidator = [
  // Full Legal Name
  body("fullLegalName")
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

  // Bangladesh Mobile Number
  body("phone")
    .isString()
    .withMessage("Phone must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Phone number is required.")
    .bail()
    .customSanitizer(normalizePhone)
    .custom(isValidBDPhone)
    .withMessage("Enter a valid Bangladesh mobile number."),

  // Seller Type
  body("sellerType")
    .isString()
    .withMessage("Seller type must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Seller type is required.")
    .bail()
    .isIn(validSellerTypes)
    .withMessage("Please select a valid seller type."),

  // NID Number
  body("nidNumber")
    .isString()
    .withMessage("NID number must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("NID number is required.")
    .bail()
    .matches(/^(?:\d{10}|\d{13}|\d{17})$/)
    .withMessage("Enter a valid 10, 13, or 17 digit NID number."),

  // Trade License Number
  body("tradeLicenseNumber")
    .isString()
    .withMessage("Trade license number must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Trade license number is required.")
    .bail()
    .matches(/^[A-Za-z0-9]{5,30}$/)
    .withMessage(
      "Trade license number must contain 5 to 30 letters or numbers.",
    ),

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

  // Information Confirmation
  body("infoVerified")
    .equals("true")
    .withMessage("You must confirm that your information is accurate."),

  // Seller Agreement
  body("sellerAgreementAccepted")
    .equals("true")
    .withMessage("You must accept the seller agreement."),
];

// Merchant Profile Updated Validator

export const updateProfileValidation = [
  body("owner_name")
    .optional()
    .isString()
    .withMessage("Name must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .bail()
    .isLength({ min: 4 })
    .withMessage("Name must be at least 4 characters.")
    .bail()
    .matches(nameRegex)
    .withMessage(
      "Name can only contain letters, spaces, apostrophes, and hyphens.",
    ),

  body("phone")
    .optional()
    .isString()
    .withMessage("Phone must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Phone cannot be empty.")
    .bail()
    .matches(/^\+?[\d\s-]+$/)
    .withMessage("Enter a valid Bangladesh mobile number.")
    .bail()
    .customSanitizer(normalizePhone)
    .custom(isValidBDPhone)
    .withMessage("Enter a valid Bangladesh mobile number."),
];

// Update Password Validator

export const updatePasswordValidation = [
  body("currentPassword")
    .isString()
    .withMessage("Current password must be a string.")
    .bail()
    .notEmpty()
    .withMessage("Current password is required."),

  body("newPassword")
    .isString()
    .withMessage("Password must be a string.")
    .bail()
    .notEmpty()
    .withMessage("New password is required.")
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
    .withMessage("Password must contain at least one number or symbol.")
    .bail()
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage("New password must be different from current password."),

  body("confirmPassword")
    .isString()
    .withMessage("Confirmation password must be a string.")
    .bail()
    .notEmpty()
    .withMessage("Please confirm your new password.")
    .bail()
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("Passwords do not match."),
];
