import { body } from "express-validator";

// Register Validator
export const merchantApplicationValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 4 })
    .withMessage("Name must be at least 4 characters")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("Name can only contain letters and spaces"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Please enter a valid email address")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .customSanitizer((value) => value.toLowerCase())
    .normalizeEmail(),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Contact phone number is required.")
    .bail()
    .customSanitizer((value) => {
      let v = String(value).replace(/[\s-]/g, ""); // remove spaces and dashes

      if (v.startsWith("+880")) v = v.slice(4); // remove +880 if present
      if (!v.startsWith("0")) v = "0" + v; // add leading 0 if missing

      return v;
    })
    .matches(/^\d{11}$/)
    .withMessage("Enter a valid Bangladesh mobile number."),

  body("tradeLicense")
    .trim()
    .notEmpty()
    .withMessage("Trade license, NID, or BIN code is required")
    .matches(/^[A-Za-z0-9]{8,20}$/)
    .withMessage(
      "Enter a valid Trade license / NID / BIN (8–20 alphanumeric characters)",
    ),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number"),

  body("agreed")
    .custom((value) => value === true)
    .withMessage("You must accept the merchant agreement."),
];

// Merchant Profile Updated Validator
export const updateProfileValidation = [
  body("owner_name")
    .optional()
    .isString()
    .withMessage("Name must be a string.")
    .trim()
    .isLength({ min: 4 })
    .withMessage("Name must be at least 4 characters.")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("Name can only contain letters and spaces."),

  body("phone")
    .optional()
    .trim()
    .customSanitizer((value) => {
      let v = String(value).replace(/[\s-]/g, ""); // remove spaces and dashes

      if (v.startsWith("+880")) v = v.slice(4); // remove +880 if present
      if (!v.startsWith("0")) v = "0" + v; // add leading 0 if missing

      return v;
    })
    .matches(/^\d{11}$/)
    .withMessage("Enter a valid Bangladesh mobile number."),
];

// Update Password Validator
export const updatePasswordValidation = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required."),

  body("newPassword")
    .notEmpty()
    .withMessage("New password is required.")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage("New password must be different from current password"),

  body("confirmPassword")
    .notEmpty()
    .withMessage("Please confirm your new password.")
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("Passwords do not match"),
];
