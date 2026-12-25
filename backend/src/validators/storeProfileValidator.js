import { body } from "express-validator";

const text = (field, label, min, max) =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .bail()
    .isLength({ min, max })
    .withMessage(`${label} must be ${min}-${max} characters.`);

export const storeValidation = [
  text("name", "Store Name", 4, 60)
    .bail()
    .matches(/^[A-Za-z0-9 _-]+$/)
    .withMessage(
      "Store Name can only contain letters, numbers, spaces, - and _.",
    ),

  body("handle")
    .trim()
    .toLowerCase()
    .matches(/^@[a-z0-9_-]{3,30}$/)
    .withMessage(
      "Handle must start with @ and have 3-30 letters, numbers, - or _.",
    ),

  text("tagline", "Store Tagline", 5, 200),
  text("description", "Store Description", 20, 500),

  body("logoUrl").trim().notEmpty().withMessage("Store Logo is required."),
  body("bannerUrl").trim().notEmpty().withMessage("Store Banner is required."),

  body("email")
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("Enter a valid contact email address."),

  body("phone")
    .customSanitizer((v) => String(v || "").replace(/[\s-]/g, ""))
    .matches(/^(\+?880|0)?1[3-9]\d{8}$/)
    .withMessage("Enter a valid Bangladesh phone number."),

  text("supportHours", "Support Hours", 4, 100),
  text("address", "Business Address", 5, 250),
  text("city", "City", 2, 100),

  body("postalCode")
    .trim()
    .matches(/^\d{4}$/)
    .withMessage("Postal Code must be exactly 4 digits."),
];
