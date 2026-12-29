import { Router } from "express";

import { authenticateToken } from "../middleware/authenticateToken.js";
import {
  getMerchantProfile,
  getMerchantStore,
  postMerchantStore,
  resubmitMerchantApplicationController,
  updateMerchantAccountController,
  updateMerchantStoreProfile,
} from "../controllers/merchant.application.controller.js";
import { merchantDocumentUpload } from "../middleware/merchantUpload.middleware.js";
import { validateMerchantResubmission } from "../validators/merchantResubmitValidator.js";
import { validate } from "../middleware/validate.middleware.js";
import { storeValidation } from "../validators/storeProfileValidator.js";

const router = Router();

// All merchant routes below are protected.
router.use(authenticateToken);

// Get Single Merchant Profile
router.get("/profile", getMerchantProfile);

// Resubmit Merchant Application
router.patch(
  "/application/resubmit",
  merchantDocumentUpload,
  validateMerchantResubmission,
  validate,
  resubmitMerchantApplicationController,
);

// Create Store Profile
router.post("/store/profile", storeValidation, validate, postMerchantStore);

// Get Single Merchant Store
router.get("/store/profile", getMerchantStore);

// Update Store Profile
router.put(
  "/store/profile",
  storeValidation,
  validate,
  updateMerchantStoreProfile,
);

// Update Merchant Name, Phone
router.patch("/profile", updateMerchantAccountController);

// Update user password
// router.patch(
//   "/profile/password",
//   updatePasswordValidation,
//   validate,
//   updateMerchantPassword,
// );

export default router;
