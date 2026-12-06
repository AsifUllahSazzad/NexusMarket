import { Router } from "express";

import { authenticateToken } from "../middleware/authenticateToken.js";

import {
  getMerchantStore,
  getMyMerchantApplication,
  postMerchantStore,
  resubmitMerchantApplicationController,
  updateMerchantPassword,
  updateUserProfile,
} from "../controllers/merchant.application.controller.js";
import { storeValidation } from "../validators/storeProfileValidator.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  updatePasswordValidation,
  updateProfileValidation,
} from "../validators/merchantApplicationValidator.js";

const router = Router();

// All merchant routes below are protected.
router.use(authenticateToken);

// Get Single Merchant Profile
router.get("/profile", getMyMerchantApplication);

// Resubmit Merchant Application
router.post(
  "/applications/:applicationId/resubmit",
  resubmitMerchantApplicationController,
);

// Create Store Profile
router.put("/store/profile", storeValidation, validate, postMerchantStore);

// Get Single Merchant Store
router.get("/store/profile", getMerchantStore);

// Update name and/or phone number
router.patch("/profile", updateProfileValidation, validate, updateUserProfile);

// Update user password
router.patch(
  "/profile/password",
  updatePasswordValidation,
  validate,
  updateMerchantPassword,
);

export default router;
