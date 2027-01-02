import { body } from "express-validator";

// Checks that the field is a string, trims it, and checks it isn't empty
const requiredString = (field, message) =>
  body(field)
    .isString()
    .withMessage(message)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(message)
    .bail();

export const buyerAddressValidation = [
  requiredString("recipientName", "Recipient name is required.")
    .isLength({ min: 4 })
    .withMessage("Recipient name must be at least 4 characters.")
    .bail()
    .isLength({ max: 80 })
    .withMessage("Recipient name cannot exceed 80 characters.")
    .bail()
    .matches(/^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/)
    .withMessage(
      "Name can only contain letters, spaces, apostrophes, and hyphens.",
    ),

  body("contactPhone")
    .isString()
    .withMessage("Contact phone number is required.")
    .bail()
    .customSanitizer((value) => value.replace(/[\s\-()]/g, ""))
    .notEmpty()
    .withMessage("Contact phone number is required.")
    .bail()
    .not()
    .isIn(["+880", "880"])
    .withMessage("Contact phone number is required.")
    .bail()
    .matches(/^(\+?880|0)1[3-9]\d{8}$/)
    .withMessage(
      "Enter a valid Bangladesh mobile number (e.g. +880 1712-448910).",
    )
    .bail()
    // Save every number as +8801XXXXXXXXX
    .customSanitizer((value) => value.replace(/^(\+?880|0)/, "+880")),

  requiredString("streetAddress", "Street / house address is required.")
    .isLength({ min: 5 })
    .withMessage("Enter a complete street address (at least 5 characters).")
    .bail()
    .isLength({ max: 250 })
    .withMessage("Street address cannot exceed 250 characters."),

  requiredString("areaThana", "Area / Thana is required.")
    .isLength({ min: 2 })
    .withMessage("Area / Thana must be at least 2 characters.")
    .bail()
    .isLength({ max: 100 })
    .withMessage("Area / Thana cannot exceed 100 characters."),

  requiredString("deliveryCity", "Please select a city.")
    .isLength({ min: 2 })
    .withMessage("City must be at least 2 characters.")
    .bail()
    .isLength({ max: 100 })
    .withMessage("City cannot exceed 100 characters."),

  requiredString("postalCode", "Postal code is required.")
    .matches(/^\d{4}$/)
    .withMessage("Postal code must contain exactly 4 digits."),
];
