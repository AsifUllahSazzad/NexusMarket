import { Router } from "express";

import { authenticateToken } from "../middleware/authenticateToken.js";
import {
  createBuyerAddressController,
  getBuyerAddressesController,
  getBuyerProfileController,
  updateBuyerAddressController,
  updateBuyerProfileController,
} from "../controllers/buyer.controller.js";
import { buyerAddressValidation } from "../validators/buyerAddressValidator.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

// All buyer routes below are protected.
router.use(authenticateToken);

// Get Buyer Single Profile
router.get("/profile", getBuyerProfileController);

// Update Buyer Profile
router.patch("/profile", updateBuyerProfileController);

// Add Shipping Address for Buyer
router.post(
  "/addresses",
  buyerAddressValidation,
  validate,
  createBuyerAddressController,
);

// Get Buyer Shipping Addresses
router.get("/addresses", getBuyerAddressesController);

// Update Shipping Address for Buyer
router.put(
  "/addresses/:addressId",
  buyerAddressValidation,
  validate,
  updateBuyerAddressController,
);

export default router;
