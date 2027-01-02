import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import {
  createBuyerAccountModel,
  createBuyerAddressModel,
  findBuyerProfileByIdModel,
  getBuyerAddressesModel,
  updateBuyerAddressModel,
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

// Add Shipping Address for Buyer
export const createBuyerAddressController = async (req, res) => {
  try {
    // 1. Get authenticated buyer ID
    const buyerId = req.user.id;

    // 2. Get address information
    const {
      addressLabel,
      recipientName,
      contactPhone,
      streetAddress,
      areaThana,
      deliveryCity,
      postalCode,
      isDefault,
    } = req.body;

    // 4. Prepare address data
    const addressData = {
      addressLabel: addressLabel.trim(),
      recipientName: recipientName.trim(),
      contactPhone: contactPhone.trim(),
      streetAddress: streetAddress.trim(),
      areaThana: areaThana.trim(),
      deliveryCity: deliveryCity.trim(),
      postalCode: postalCode?.trim() || null,
      isDefault: isDefault === true,
    };

    // 5. Create address
    const savedAddress = await createBuyerAddressModel(buyerId, addressData);

    // 6. Send response
    return res.status(201).json({
      success: true,
      message: "Shipping address created successfully.",
      address: savedAddress,
    });
  } catch (error) {
    console.error("Create Buyer Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while creating shipping address.",
    });
  }
};

// Get Buyer Addresses
export const getBuyerAddressesController = async (req, res) => {
  try {
    // 1. Get authenticated buyer ID
    const buyerId = req.user.id;

    // 2. Get buyer addresses
    const addresses = await getBuyerAddressesModel(buyerId);

    // console.log("Buyer Addresses:-> ", addresses);

    // 3. Return response
    return res.status(200).json({
      success: true,
      message: "Buyer addresses retrieved successfully.",
      addresses,
    });
  } catch (error) {
    console.error("Get Buyer Addresses Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while retrieving buyer addresses.",
    });
  }
};

// Update Buyer Address
export const updateBuyerAddressController = async (req, res) => {
  try {
    // 1. Get authenticated buyer ID
    const buyerId = req.user.id;

    // 2. Get address ID
    const { addressId } = req.params;

    // 3. Get updated address information
    const {
      addressLabel,
      recipientName,
      contactPhone,
      streetAddress,
      areaThana,
      deliveryCity,
      postalCode,
      isDefault,
    } = req.body;

    // 4. Validate address ID
    if (!/^\d+$/.test(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID.",
      });
    }

    // 5. Validate required fields
    if (
      !addressLabel?.trim() ||
      !recipientName?.trim() ||
      !contactPhone?.trim() ||
      !streetAddress?.trim() ||
      !areaThana?.trim() ||
      !deliveryCity?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required address fields.",
      });
    }

    // 6. Prepare address data
    const addressData = {
      addressLabel: addressLabel.trim(),
      recipientName: recipientName.trim(),
      contactPhone: contactPhone.trim(),
      streetAddress: streetAddress.trim(),
      areaThana: areaThana.trim(),
      deliveryCity: deliveryCity.trim(),
      postalCode: postalCode?.trim() || null,
      isDefault: isDefault === true,
    };

    // 7. Update buyer address
    const updatedAddress = await updateBuyerAddressModel(
      buyerId,
      addressId,
      addressData,
    );

    // 8. Check address existence and ownership
    if (!updatedAddress) {
      return res.status(404).json({
        success: false,
        message: "Shipping address not found.",
      });
    }

    // 9. Return updated address
    return res.status(200).json({
      success: true,
      message: "Shipping address updated successfully.",
      address: updatedAddress,
    });
  } catch (error) {
    console.error("Update Buyer Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while updating shipping address.",
    });
  }
};
