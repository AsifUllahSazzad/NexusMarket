import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import {
  createBuyerAccountModel,
  findBuyerProfileByIdModel,
  updateBuyerProfileModel,
} from "../models/buyerModel.js";

// Buyer Registration
export const registerBuyerController = async (req, res, next) => {
  const {
    fullName,
    email,
    phone,
    password,
    deliveryCity,
    streetAddress,
    agreed,
  } = req.body;

  // Agreement validation
  if (agreed !== true) {
    return res.status(400).json({
      success: false,
      message: "You must accept the buyer agreement.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Use the same secret as your login controller and authenticateToken
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return res.status(500).json({
      success: false,
      message: "JWT configuration is missing.",
    });
  }

  let client;

  try {
    // 1. Check existing email
    const existingUser = await pool.query(
      `SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1`,
      [normalizedEmail],
    );

    if (existingUser.rowCount > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // 2. Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // 3. Start transaction
    client = await pool.connect();

    await client.query("BEGIN");

    // 4. Create buyer account and profile
    const buyer = await createBuyerAccountModel(
      client,
      fullName.trim(),
      normalizedEmail,
      phone.trim(),
      passwordHash,
      deliveryCity.trim(),
      streetAddress.trim(),
      agreed,
    );

    // 5. Generate JWT
    const token = jwt.sign(
      {
        sub: String(buyer.id),
        role: buyer.role,
      },
      jwtSecret,
      {
        expiresIn: "1d",
      },
    );

    // 6. Commit transaction
    await client.query("COMMIT");

    // 7. Return JSON response
    return res.status(201).json({
      success: true,
      message: "Buyer account registered successfully.",
      token,
      user: {
        id: buyer.id,
        fullName: buyer.fullName,
        email: buyer.email,
        role: buyer.role,
      },
    });
  } catch (error) {
    console.error("Buyer Registration Error:", error);

    if (client) {
      await client.query("ROLLBACK");
    }

    // Handle duplicate email
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return next(error);
  } finally {
    if (client) {
      client.release();
    }
  }
};

// Get Buyer Single Profile
export const getBuyerProfileController = async (req, res) => {
  try {
    const userId = req.user.id;

    const buyer = await findBuyerProfileByIdModel(userId);

    // console.log("Buyer:-> ", buyer)

    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "Buyer profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Buyer profile retrieved successfully.",
      data: buyer,
    });
  } catch (error) {
    console.error("Get Buyer Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve buyer profile.",
    });
  }
};

// Update Buyer Profile

export const updateBuyerProfileController = async (req, res) => {
  try {
    const buyerId = req.user.id;
    const body = req.body;

    const profileData = {};

    // Check whether a field was actually provided
    const hasField = (field) =>
      Object.prototype.hasOwnProperty.call(body, field);

    // 1. Full name (optional)
    if (hasField("fullName")) {
      if (typeof body.fullName !== "string" || !body.fullName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid full name.",
        });
      }

      profileData.fullName = body.fullName.trim();
    }

    // 2. Email (optional)
    if (hasField("email")) {
      if (typeof body.email !== "string" || !body.email.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid email address.",
        });
      }

      profileData.email = body.email.trim().toLowerCase();
    }

    // 3. Phone (optional)
    if (hasField("phone")) {
      if (typeof body.phone !== "string" || !body.phone.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid phone number.",
        });
      }

      profileData.phone = body.phone.trim();
    }

    // 4. Delivery city (optional)
    if (hasField("deliveryCity")) {
      if (typeof body.deliveryCity !== "string" || !body.deliveryCity.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid delivery city.",
        });
      }

      profileData.deliveryCity = body.deliveryCity.trim();
    }

    // 5. Avatar (optional, null or empty string removes avatar)
    if (hasField("avatarUrl")) {
      if (body.avatarUrl !== null && typeof body.avatarUrl !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid avatar URL.",
        });
      }

      profileData.avatarUrl =
        typeof body.avatarUrl === "string" && body.avatarUrl.trim()
          ? body.avatarUrl.trim()
          : null;
    }

    // Prevent empty requests
    if (Object.keys(profileData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No profile information provided.",
      });
    }

    // Update profile
    const updatedProfile = await updateBuyerProfileModel(buyerId, profileData);

    if (!updatedProfile) {
      return res.status(404).json({
        success: false,
        message: "Buyer profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Buyer profile updated successfully.",
      profile: updatedProfile,
    });
  } catch (error) {
    console.error("Update Buyer Profile Error:", error);

    // Handle duplicate email
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
