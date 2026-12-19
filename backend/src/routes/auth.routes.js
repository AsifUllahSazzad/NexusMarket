import express from "express";
import { registerMerchant } from "../controllers/merchant.application.controller.js";
import { merchantDocumentUpload } from "../middleware/merchantUpload.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { checkEmailAvailability } from "../controllers/merchant.application.controller.js";

import { merchantRegistrationValidation } from "../validators/merchantApplicationValidator.js";
import { loginAccount } from "../controllers/auth.controller.js";

const router = express.Router();

// Customer Registration
// router.post(
//   "/register/customer",
//   buyerRegistrationValidation,
//   validate,
//   registerBuyer,
// );

// Check email address
router.get("/check-email", checkEmailAvailability);

// Merchant Registration
router.post(
  "/register/merchant",
  merchantDocumentUpload,
  merchantRegistrationValidation,
  validate,
  registerMerchant,
);

// Login Anyone
router.post("/login", loginAccount);

export default router;
