import { body } from "express-validator";

export const storeValidation = [
  // Store Banner (required)
  body("storeBanner")
    .trim()
    .notEmpty()
    .withMessage("Store banner is required.")
    .bail()
    .matches(/^data:image\/(jpeg|jpg|png|webp|avif);base64,/)
    .withMessage("Store banner must be a valid JPG, PNG, WebP, or Avif image."),

  // Store Logo (required)
  body("storeLogo")
    .trim()
    .notEmpty()
    .withMessage("Store logo is required.")
    .bail()
    .matches(/^data:image\/(jpeg|jpg|png|webp|avif);base64,/)
    .withMessage("Store logo must be a valid JPG, PNG, WebP, or Avif image."),

  // Store name
  body("storeName")
    .trim()
    .notEmpty()
    .withMessage("Store name is required.")
    .bail()
    .isLength({ min: 4, max: 60 })
    .withMessage("Store name must be between 4 and 100 characters."),

  // Store handle
  body("handle")
    .trim()
    .notEmpty()
    .withMessage("Store handle is required.")
    .toLowerCase()
    .bail()
    .matches(/^@[a-zA-Z0-9_]{3,30}$/)
    .withMessage(
      "Handle must start with @ and contain 3-30 letters, numbers, or underscores.",
    ),

  // Tagline (optional)
  body("tagline")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 200 })
    .withMessage("Tagline cannot exceed 200 characters."),

  // Description (optional)
  body("description")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Description cannot exceed 2000 characters."),

  // Email
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Support email is required.")
    .bail()
    .isLength({ max: 255 })
    .withMessage("Enter a valid support email address.")
    .bail()
    .isEmail()
    .withMessage("Enter a valid support email address."),

  // Bangladesh mobile number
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

  // Support hours (optional)
  body("supportHours")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 150 })
    .withMessage("Support hours cannot exceed 150 characters."),

  // Address
  body("address")
    .trim()
    .notEmpty()
    .withMessage("Street address is required.")
    .bail()
    .isLength({ min: 5, max: 250 })
    .withMessage("Address must be between 5 and 250 characters."),

  // City
  body("city")
    .trim()
    .notEmpty()
    .withMessage("City is required.")
    .bail()
    .isLength({ min: 2, max: 100 })
    .withMessage("City must be between 2 and 100 characters."),

  // Bangladesh postal code
  body("postalCode")
    .trim()
    .notEmpty()
    .withMessage("Postal code is required.")
    .bail()
    .matches(/^\d{4}$/)
    .withMessage("Postal code must contain exactly 4 digits."),
];
