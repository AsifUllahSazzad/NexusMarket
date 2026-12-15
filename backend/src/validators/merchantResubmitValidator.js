import { body } from "express-validator";
import {
  isValidBDPhone,
  normalizePhone,
} from "../services/phoneNumberNormalization.js";

const SELLER_TYPES = [
  "Retailer / Reseller",
  "Wholesaler",
  "Manufacturer",
  "Brand Owner",
  "Authorized Distributor / Dealer",
  "Importer",
  "Other",
];

const nameRegex = /^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/;

export const validateMerchantResubmission = [
  // Full legal name
  body("ownerName")
    .trim()
    .isLength({ min: 4, max: 150 })
    .withMessage("Enter a valid full legal name.")
    .matches(nameRegex)
    .withMessage(
      "Name can only contain letters, spaces, apostrophes, and hyphens.",
    ),

  // Email
  body("email")
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("Enter a valid email address.")
    .isLength({ max: 200 })
    .withMessage("Email is too long.")
    .customSanitizer((value) => value.toLowerCase()),

  // Bangladesh mobile number
  body("phone")
    .customSanitizer(normalizePhone)
    .custom(isValidBDPhone)
    .withMessage("Enter a valid Bangladesh mobile number."),

  // Optional password
  body("password")
    .optional({ values: "falsy" })
    .isString()
    .isLength({ min: 8 })
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter.")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter.")
    .matches(/[\d\W_]/)
    .withMessage(
      "Password must contain at least one number or special character.",
    ),

  // Seller type
  body("sellerType")
    .isIn(SELLER_TYPES)
    .withMessage("Invalid seller account type."),

  // NID number
  body("nidNumber")
    .trim()
    .customSanitizer((value) => String(value ?? "").replace(/[\s-]/g, ""))
    .matches(/^(?:\d{10}|\d{13}|\d{17})$/)
    .withMessage("Enter a valid 10, 13, or 17-digit NID number."),

  // Trade license number
  body("tradeLicenseCode")
    .trim()
    .matches(/^(?=.*\d)[A-Za-z0-9/-]{5,32}$/)
    .withMessage("Enter a valid trade license number."),
];
