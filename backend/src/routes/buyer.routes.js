import { Router } from "express";

import { authenticateToken } from "../middleware/authenticateToken.js";
import {
  getBuyerProfileController,
  updateBuyerProfileController,
} from "../controllers/buyer.controller.js";

const router = Router();

// All buyer routes below are protected.
router.use(authenticateToken);

// Get Buyer Single Profile
router.get("/profile", getBuyerProfileController);

// Update Buyer Profile
router.patch("/profile", updateBuyerProfileController);

export default router;
