import { body } from "express-validator";

const text = (field, label, min, max) =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .bail()
    .isLength({ min, max })
    .withMessage(`${label} must be ${min}-${max} characters.`);

const cleanPhone = (v) =>
  String(v || "").replace(
    /[\s\-()\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g,
    "",
  );

const getPhoneDigits = (v) => cleanPhone(v).replace(/^(\+?880)*0?/, "");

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
    .notEmpty()
    .withMessage("Store Handle is required.")
    .bail()
    .matches(/^@[a-z0-9_-]{3,30}$/)
    .withMessage(
      "Handle must start with @ and contain 3–30 letters, numbers, hyphens, or underscores.",
    )
    .bail()
    .custom((value) => {
      if (value === "@gadget_bd") {
        throw new Error(
          "This is a sample handle. Please choose your own Store Handle.",
        );
      }
      return true;
    }),

  text("tagline", "Store Tagline", 5, 200),
  text("description", "Store Description", 20, 500),

  body("logoUrl")
    .trim()
    .notEmpty()
    .withMessage("Store Logo is required.")
    .bail()
    .matches(/^data:image\/(png|jpeg|webp);base64,/)
    .withMessage("Please upload your own Store Logo (JPG, PNG, or WebP)."),

  body("bannerUrl")
    .trim()
    .notEmpty()
    .withMessage("Store Banner is required.")
    .bail()
    .matches(/^data:image\/(png|jpeg|webp);base64,/)
    .withMessage("Please upload your own Store Banner (JPG, PNG, or WebP)."),

  body("email")
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage("Contact Email is required.")
    .bail()
    .isEmail()
    .withMessage("Enter a valid contact email address.")
    .bail()
    .custom((value) => {
      if (value === "support@gadgetbd.nexus.market") {
        throw new Error(
          "This is a sample email. Please enter your own contact email.",
        );
      }
      return true;
    }),

  body("phone")
    .custom((value) => {
      const phoneDigits = getPhoneDigits(value);

      if (!phoneDigits) {
        throw new Error("Contact Phone is required.");
      } else if (phoneDigits === "1711904820") {
        throw new Error(
          "This is a sample number. Please enter your own contact number.",
        );
      } else if (!/^1[3-9]\d{8}$/.test(phoneDigits)) {
        console.log("Rejected phone:", JSON.stringify(value));
        throw new Error(
          "Enter a valid Bangladesh phone number (e.g. +880 1711-904820).",
        );
      }
      return true;
    })
    .customSanitizer(cleanPhone),

  text("supportHours", "Support Hours", 4, 100),
  text("address", "Business Address", 5, 250),
  text("city", "City", 2, 100),

  body("postalCode")
    .trim()
    .matches(/^\d{4}$/)
    .withMessage("Postal Code must be exactly 4 digits."),
];
