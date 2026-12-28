import { Router } from "express";

import { authenticateToken } from "../middleware/authenticateToken.js";

import { requireApprovedMerchant } from "../middleware/requireApprovedMerchant.js";
import {
  createProductController,
  deleteMerchantProductController,
  getMerchantProductsController,
  updateMerchantProductController,
  updateProductListingStatusController,
  updateProductStockController,
} from "../controllers/product.controller.js";
import { createProductValidator } from "../validators/productValidator.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

// All product-management routes require an approved merchant
router.use(authenticateToken, requireApprovedMerchant);

// Create product
router.post("/", createProductValidator, validate, createProductController);

// Get all products belonging to logged-in merchant
router.get("/", getMerchantProductsController);

// Single drop down menu (Listing Status) status update
router.patch("/:productId/status", updateProductListingStatusController);

// Single stock update (Stock)
router.patch("/:productId/stock", updateProductStockController);

// Single Product full update
router.patch(
  "/:productId",
  createProductValidator,
  validate,
  updateMerchantProductController,
);

// Delete Single Product
router.delete("/:productId", deleteMerchantProductController);

// Get one product belonging to logged-in merchant
// router.get("/:productId", getMerchantProductByIdController);

export default router;
