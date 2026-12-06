import express from "express";
import {
  buyerRegistrationValidation,
  validateBuyerRegistration,
} from "../validators/buyerRegistrationValidator.js";
import { registerBuyer } from "../controllers/customer.controller.js";
import { registerMerchant } from "../controllers/merchant.application.controller.js";
import {
  merchantApplicationValidator,
} from "../validators/merchantApplicationValidator.js";
import { login } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.middleware.js";

const router = express.Router();


// Customer Registration
router.post(
  "/register/customer",
  buyerRegistrationValidation,
  validateBuyerRegistration,
  registerBuyer,
);

// Merchant Registration
router.post(
  "/register/merchant",
  merchantApplicationValidator,
  validate,
  registerMerchant,
);

// Login Anyone
router.post("/login", login);

export default router;
