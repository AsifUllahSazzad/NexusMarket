import { body, validationResult } from "express-validator";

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

export const validateMerchantApplication = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};
