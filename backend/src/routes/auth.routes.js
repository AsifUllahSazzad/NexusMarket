import express from "express";
import { registerMerchant } from "../controllers/merchant.application.controller.js";
import { merchantDocumentUpload } from "../middleware/merchantUpload.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import { merchantRegistrationValidation } from "../validators/merchantApplicationValidator.js";
import {
  checkEmailAvailability,
  loginAccount,
} from "../controllers/auth.controller.js";
import { buyerRegistrationValidation } from "../validators/buyerRegistrationValidator.js";
import { registerBuyerController } from "../controllers/buyer.controller.js";

const router = express.Router();

// Check email address - Get
router.get("/check-email", checkEmailAvailability);

// Merchant Registration
router.post(
  "/register/merchant",
  merchantDocumentUpload,
  merchantRegistrationValidation,
  validate,
  registerMerchant,
);

// Buyer Registration
router.post(
  "/register/buyer",
  buyerRegistrationValidation,
  validate,
  registerBuyerController,
);

// Login Anyone
router.post("/login", loginAccount);

export default router;
