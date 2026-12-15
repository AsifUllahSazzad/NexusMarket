import { body } from "express-validator";
import {
  isValidBDPhone,
  normalizePhone,
} from "../services/phoneNumberNormalization.js";

const nameRegex = /^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/;
const passwordNumberSymbolRegex = /[\d\W_]/;

const nidRegex = /^(?:\d{10}|\d{13}|\d{17})$/;

const tradeLicenseRegex = /^(?=.*\d)[A-Za-z0-9/-]{5,32}$/;

const validSellerTypes = [
  "Retailer / Reseller",
  "Wholesaler",
  "Manufacturer",
  "Brand Owner",
  "Authorized Distributor / Dealer",
  "Importer",
  "Other",
];

// Merchant Registration Validator
export const merchantRegistrationValidation = [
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

  // Seller Type
  body("sellerType")
    .trim()
    .notEmpty()
    .withMessage("Seller type is required.")
    .bail()
    .isIn(validSellerTypes)
    .withMessage("Please select a valid seller type."),

  // NID Number
  body("nidNumber")
    .trim()
    .notEmpty()
    .withMessage("NID number is required.")
    .bail()
    .matches(nidRegex)
    .withMessage("Enter a valid 10, 13, or 17-digit NID number."),

  // Trade License Number
  body("tradeLicenseNumber")
    .trim()
    .notEmpty()
    .withMessage("Trade license number is required.")
    .bail()
    .matches(tradeLicenseRegex)
    .withMessage(
      "Enter a valid Trade License number (5-32 characters, including at least one digit).",
    ),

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

  // Information Confirmation
  body("infoVerified")
    .equals("true")
    .withMessage("You must confirm that your information is accurate."),

  // Seller Agreement
  body("sellerAgreementAccepted")
    .equals("true")
    .withMessage("You must accept the seller agreement."),
];

// // Merchant Profile Updated Validator

// export const updateProfileValidation = [
//   body("owner_name")
//     .optional()
//     .isString()
//     .withMessage("Name must be a string.")
//     .bail()
//     .trim()
//     .notEmpty()
//     .withMessage("Name cannot be empty.")
//     .bail()
//     .isLength({ min: 4 })
//     .withMessage("Name must be at least 4 characters.")
//     .bail()
//     .matches(nameRegex)
//     .withMessage(
//       "Name can only contain letters, spaces, apostrophes, and hyphens.",
//     ),

//   body("phone")
//     .optional()
//     .isString()
//     .withMessage("Phone must be a string.")
//     .bail()
//     .trim()
//     .notEmpty()
//     .withMessage("Phone cannot be empty.")
//     .bail()
//     .matches(/^\+?[\d\s-]+$/)
//     .withMessage("Enter a valid Bangladesh mobile number.")
//     .bail()
//     .customSanitizer(normalizePhone)
//     .custom(isValidBDPhone)
//     .withMessage("Enter a valid Bangladesh mobile number."),
// ];

// // Update Password Validator

// export const updatePasswordValidation = [
//   body("currentPassword")
//     .isString()
//     .withMessage("Current password must be a string.")
//     .bail()
//     .notEmpty()
//     .withMessage("Current password is required."),

//   body("newPassword")
//     .isString()
//     .withMessage("Password must be a string.")
//     .bail()
//     .notEmpty()
//     .withMessage("New password is required.")
//     .bail()
//     .isLength({ min: 8 })
//     .withMessage("Password must be at least 8 characters long.")
//     .bail()
//     .matches(/[A-Z]/)
//     .withMessage("Password must contain at least one uppercase letter.")
//     .bail()
//     .matches(/[a-z]/)
//     .withMessage("Password must contain at least one lowercase letter.")
//     .bail()
//     .matches(passwordCharacterRegex)
//     .withMessage("Password must contain at least one number or symbol.")
//     .bail()
//     .custom((value, { req }) => value !== req.body.currentPassword)
//     .withMessage("New password must be different from current password."),

//   body("confirmPassword")
//     .isString()
//     .withMessage("Confirmation password must be a string.")
//     .bail()
//     .notEmpty()
//     .withMessage("Please confirm your new password.")
//     .bail()
//     .custom((value, { req }) => value === req.body.newPassword)
//     .withMessage("Passwords do not match."),
// ];
