import bcrypt from "bcrypt";
import pool from "../config/db.js";
import jwt from "jsonwebtoken";
import {
  createMerchantApplication,
  createMerchantApplicationResubmissionModel,
  createMerchantStore,
  createMerchantUser,
  findMerchantApplicationByUserId,
  findRejectedMerchantApplicationModel,
  getMerchantPasswordModel,
  hasMerchantStore,
  updateMerchantAccountModel,
  updateMerchantAccountNameAndPhoneNumberModel,
  updateMerchantApplicationModel,
  updateMerchantPasswordModel,
  updateMerchantStoreProfileModel,
} from "../models/merchantApplicationModel.js";
import {
  deleteMerchantDocuments,
  saveMerchantDocument,
} from "../utils/merchantStorage.js";

// Check email is exists
export const checkEmailAvailability = async (req, res) => {
  try {
    const email = req.query.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const result = await pool.query(
      `SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1`,
      [email],
    );

    return res.status(200).json({
      success: true,
      available: result.rowCount === 0,
    });
  } catch (error) {
    console.error("Check Email Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check email availability.",
    });
  }
};

// Register Merchant
export const registerMerchant = async (req, res, next) => {
  const {
    fullLegalName,
    email,
    phone,
    password,
    sellerType,
    nidNumber,
    tradeLicenseNumber,
    infoVerified,
    sellerAgreementAccepted,
  } = req.body;

  // 1. Validate confirmation fields
  if (infoVerified !== "true" || sellerAgreementAccepted !== "true") {
    return res.status(400).json({
      success: false,
      message: "Please verify your information and accept the agreement.",
    });
  }

  // 2. Validate uploaded documents
  const requiredFiles = ["nidFront", "nidBack", "ownerPhoto", "tradeLicense"];

  for (const field of requiredFiles) {
    if (!req.files?.[field]?.[0]) {
      return res.status(400).json({
        success: false,
        message: `Missing required document: ${field}.`,
      });
    }
  }

  let client;
  let transactionStarted = false;

  const savedDocuments = [];

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    // 3. Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Connect to database
    client = await pool.connect();

    // 5. Start transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // 6. Create merchant user
    const user = await createMerchantUser(client, {
      fullLegalName,
      email,
      phone,
      passwordHash,
    });

    // 7. Save NID front
    const nidFrontUrl = await saveMerchantDocument(
      user.id,
      req.files.nidFront[0],
    );
    savedDocuments.push(nidFrontUrl);

    // 8. Save NID back
    const nidBackUrl = await saveMerchantDocument(
      user.id,
      req.files.nidBack[0],
    );
    savedDocuments.push(nidBackUrl);

    // 9. Save owner photo
    const ownerPhotoUrl = await saveMerchantDocument(
      user.id,
      req.files.ownerPhoto[0],
    );
    savedDocuments.push(ownerPhotoUrl);

    // 10. Save trade license
    const tradeLicenseDocumentUrl = await saveMerchantDocument(
      user.id,
      req.files.tradeLicense[0],
    );
    savedDocuments.push(tradeLicenseDocumentUrl);

    // 11. Create merchant application
    const application = await createMerchantApplication(client, {
      userId: user.id,
      sellerType,
      nidNumber,
      tradeLicenseNumber,
      nidFrontUrl,
      nidBackUrl,
      ownerPhotoUrl,
      tradeLicenseDocumentUrl,
    });

    // 12. Generate JWT before committing
    const token = jwt.sign(
      {
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        subject: String(user.id),
        expiresIn: "10h",
      },
    );

    // 13. Commit transaction
    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Merchant application submitted successfully.",
      token,
      user,
      application,
    });
  } catch (error) {
    console.error("Register Merchant Error:", error);

    // 14. Rollback database transaction
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        error.rollbackError = rollbackError;
      }
    }

    // 15. Remove uploaded files if registration failed
    try {
      await deleteMerchantDocuments(savedDocuments);
    } catch (cleanupError) {
      error.cleanupError = cleanupError;
    }

    // 16. Handle duplicate email
    if (error.code === "23505" && error.constraint === "users_email_key") {
      return res.status(409).json({
        success: false,
        message: "This email is already registered.",
      });
    }

    // 17. Handle duplicate NID
    if (
      error.code === "23505" &&
      error.constraint === "merchant_applications_nid_number_key"
    ) {
      return res.status(409).json({
        success: false,
        message: "This NID number is already registered.",
      });
    }

    return next(error);
  } finally {
    if (client) {
      client.release();
    }
  }
};

// Get Merchant Profile and Application
export const getMerchantProfile = async (req, res) => {
  try {
    const merchantId = req.user.id;

    const application = await findMerchantApplicationByUserId(merchantId);

    console.log(application);

    // Application not found
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Merchant application not found.",
      });
    }

    // Format application data for frontend
    const formattedApplication = {
      ...application,

      ownerName: application.full_name,
      email: application.email,
      phone: application.mobile_phone,

      sellerType: application.seller_type,
      nidNumber: application.nid_number,

      tradeLicense: application.trade_license_code,

      status: application.status,

      rejectionTitle: application.rejection_title,
      rejectionReason: application.rejection_reason,
      requiredAction: application.required_action,

      reviewedAt: application.reviewed_at
        ? new Date(application.reviewed_at).toLocaleDateString("en-GB")
        : null,

      submittedAt: application.submitted_at
        ? new Date(application.submitted_at).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })
        : null,

      updatedAt: application.updated_at
        ? new Date(application.updated_at).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })
        : null,

      submittedTimestamp: application.submitted_at
        ? new Date(application.submitted_at).getTime()
        : null,

      documents: {
        nidFrontUrl: application.nid_front_url,
        nidBackUrl: application.nid_back_url,
        ownerPhotoUrl: application.owner_photo_url,
        tradeLicenseDocumentUrl: application.trade_license_document_url,
      },
    };

    return res.status(200).json({
      success: true,
      message: "Merchant profile retrieved successfully.",
      application: formattedApplication,
    });
  } catch (error) {
    console.error("Get merchant profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve merchant profile.",
    });
  }
};

// Resubmit Merchant Application
export const resubmitMerchantApplicationController = async (req, res, next) => {
  let client;
  let transactionStarted = false;
  const savedDocuments = [];

  try {
    // Authenticate merchant
    const merchantId = req.user?.id;

    if (!merchantId) {
      return res.status(401).json({
        success: false,
        message: "Merchant authentication required.",
      });
    }

    // Get validated request data
    const {
      ownerName,
      email,
      phone,
      password,
      sellerType,
      nidNumber,
      tradeLicenseCode,
      complianceNote,
    } = req.body || {};

    // Hash optional password
    let passwordHash = null;

    if (password) {
      passwordHash = await bcrypt.hash(password, 12);
    }

    // Get files
    const files = req.files || {};
    const required = ["nidFront", "nidBack", "ownerPhoto", "tradeLicense"];
    if (required.some((f) => !files[f]?.[0])) {
      return res.status(400).json({
        success: false,
        message: "All four updated merchant documents are required.",
      });
    }

    // Save files and get permanent URLs
    const nidFrontUrl = await saveMerchantDocument(
      merchantId,
      files.nidFront[0],
    );
    const nidBackUrl = await saveMerchantDocument(merchantId, files.nidBack[0]);
    const ownerPhotoUrl = await saveMerchantDocument(
      merchantId,
      files.ownerPhoto[0],
    );
    const tradeLicenseDocumentUrl = await saveMerchantDocument(
      merchantId,
      files.tradeLicense[0],
    );

    // 5. Prepare shared model data
    const merchantData = {
      merchantId,
      ownerName,
      email,
      phone,
      passwordHash,
      sellerType,
      nidNumber,
      nidFrontUrl,
      nidBackUrl,
      ownerPhotoUrl,
      tradeLicenseCode,
      tradeLicenseDocumentUrl,
      complianceNote:
        typeof complianceNote === "string" ? complianceNote.trim() : null,
    };

    // 6. Connect to database
    client = await pool.connect();

    // 7. Start transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // Find and lock rejected application
    const applicationCheck = await findRejectedMerchantApplicationModel(
      client,
      merchantId,
    );

    if (applicationCheck.notFound) {
      const error = new Error("Merchant application not found.");
      error.statusCode = 404;
      throw error;
    }

    if (applicationCheck.conflict) {
      const error = new Error(
        `Your application cannot be resubmitted while its status is ${applicationCheck.currentStatus}.`,
      );
      error.statusCode = 409;
      throw error;
    }

    // Add application ID for the next models
    merchantData.applicationId = applicationCheck.applicationId;

    // Update user account
    const account = await updateMerchantAccountModel(client, merchantData);

    if (!account) {
      const error = new Error("Merchant account not found.");
      error.statusCode = 404;
      throw error;
    }

    // Update existing merchant application
    const application = await updateMerchantApplicationModel(
      client,
      merchantData,
    );

    if (!application) {
      throw new Error("Failed to update merchant application.");
    }

    // Create resubmission history
    const submission = await createMerchantApplicationResubmissionModel(
      client,
      merchantData,
    );

    // Commit transaction
    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Merchant application resubmitted successfully.",
      data: {
        account,
        application,
        submission,
      },
    });
  } catch (error) {
    console.log(error);

    // Rollback only when transaction is active
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Transaction rollback failed:", rollbackError);
      }

      transactionStarted = false;
    }

    // Remove newly uploaded files if the resubmission failed
    try {
      await deleteMerchantDocuments(savedDocuments);
    } catch (cleanupError) {
      console.error("Cleanup failed:", cleanupError);
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Merchant application resubmission error:", error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  } finally {
    client?.release();
  }
};

// Create Merchant Store
export const postMerchantStore = async (req, res) => {
  // console.log("->Store", req.body)

  try {
    // Get authenticated merchant ID
    const merchantId = req.user?.id;

    if (!merchantId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Normalize request data
    const storeProfileData = {
      storeBanner: req.body.bannerUrl?.trim() || "",
      storeLogo: req.body.logoUrl?.trim() || "",
      storeName: req.body.name?.trim() || "",
      handle: req.body.handle?.trim().toLowerCase() || "",
      tagline: req.body.tagline?.trim() || "",
      description: req.body.description?.trim() || "",
      email: req.body.email?.trim().toLowerCase() || "",
      phone: req.body.phone?.trim() || "",
      supportHours:
        req.body.supportHours?.trim() || "Sat – Thu, 9:00 AM – 8:00 PM BST",
      address: req.body.address?.trim() || "",
      city: req.body.city?.trim() || "",
      postalCode: req.body.postalCode?.trim() || "",
    };

    //  Check whether merchant already has a store
    const existingStore = await hasMerchantStore(merchantId);

    // console.log("existingStore",existingStore)

    if (existingStore) {
      return res.status(409).json({
        success: false,
        message: "You have already created a store.",
      });
    }

    // Create merchant store
    const newStore = await createMerchantStore(merchantId, storeProfileData);

    // Send response
    return res.status(201).json({
      success: true,
      message: "Your store has been created successfully.",
      storeProfile: newStore,
    });
  } catch (error) {
    console.error("Create merchant store error:", error);

    // Handle duplicate database constraints
    if (error.code === "23505") {
      if (error.constraint?.includes("store_handle")) {
        return res.status(409).json({
          success: false,
          message: "This store handle is already taken.",
          errors: {
            handle: "Please choose another store handle.",
          },
        });
      }

      if (error.constraint?.includes("merchant_id")) {
        return res.status(409).json({
          success: false,
          message: "You already have a store.",
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating your store.",
    });
  }
};

// Get Single Merchant Store
export const getMerchantStore = async (req, res) => {
  try {
    const merchantId = req.user?.id;

    // Ensure authenticated merchant ID exists
    if (!merchantId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const hasStore = await hasMerchantStore(merchantId);

    return res.status(200).json({
      success: true,
      hasStore,
      message: hasStore
        ? "Merchant store already exists."
        : "Merchant store does not exist.",
    });
  } catch (error) {
    console.error("Get merchant store error:", error);

    return res.status(500).json({
      success: false,
      message:
        "An unexpected error occurred while checking the merchant store.",
    });
  }
};

// Update Store Profile - Merchant Store
export const updateMerchantStoreProfile = async (req, res) => {
  // console.log("Update Store Proifle: ", req.body)

  try {
    const merchantId = req.user.id;

    const updatedStore = await updateMerchantStoreProfileModel({
      merchantId,
      updates: req.body,
    });

    if (!updatedStore) {
      return res.status(404).json({
        success: false,
        message: "Store profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Store profile updated successfully.",
      store: updatedStore,
    });
  } catch (error) {
    console.error("Update Store Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update store profile.",
    });
  }
};

// Update Merchant Name and Phone Number
export const updateMerchantAccountController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { ownerName } = req.body;
    let { phone } = req.body;

    // Validate request body
    if (ownerName === undefined && phone === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name or phone number is required.",
      });
    }

    // Validate merchant full name
    if (ownerName !== undefined) {
      if (typeof ownerName !== "string") {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid name.",
        });
      }

      const trimmedName = ownerName.trim();

      if (!trimmedName || trimmedName.length < 4) {
        return res.status(400).json({
          success: false,
          message: "Enter your full name (at least 4 characters).",
        });
      } else if (!/^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/.test(trimmedName)) {
        return res.status(400).json({
          success: false,
          message:
            "Name can only contain letters, spaces, apostrophes, and hyphens.",
        });
      } else if (trimmedName.length > 150) {
        return res.status(400).json({
          success: false,
          message: "Name cannot exceed 150 characters.",
        });
      }
    }

    // Validate merchant phone number
    if (phone !== undefined) {
      if (typeof phone !== "string") {
        return res.status(400).json({
          success: false,
          message: "Enter a valid mobile number.",
        });
      }

      const cleanPhone = phone.replace(/[\s-]/g, "");

      if (!cleanPhone) {
        return res.status(400).json({
          success: false,
          message: "Mobile number is required.",
        });
      } else if (!/^(?:\+?880|0)1[3-9]\d{8}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid mobile number (e.g. 01712345678).",
        });
      }

      phone = cleanPhone;
    }

    // Update user information
    const updatedUser = await updateMerchantAccountNameAndPhoneNumberModel({
      userId,
      fullName: ownerName !== undefined ? ownerName.trim() : null,
      phone: phone !== undefined ? phone : null,
    });

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "Merchant account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Merchant account updated successfully.",
      user: {
        id: updatedUser.id,
        ownerName: updatedUser.full_name,
        email: updatedUser.email,
        phone: updatedUser.mobile_phone,
      },
    });
  } catch (error) {
    console.error("Update Merchant Account Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Update Merchant User Password
export const updateMerchantPasswordController = async (req, res) => {
  console.log("Update->", req.body);

  try {
    const merchantId = req.user.id;

    const { currentPassword, newPassword } = req.body;

    // Validate request body
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    // Validate new password
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long.",
      });
    }

    if (
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[\d\W_]/.test(newPassword)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain uppercase, lowercase, and a number or special character.",
      });
    }

    // Get existing password hash
    const merchant = await getMerchantPasswordModel(merchantId);

    if (!merchant) {
      return res.status(404).json({
        success: false,
        message: "Merchant account not found.",
      });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      merchant.password_hash,
    );

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    // Prevent reusing the current password
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from your current password.",
      });
    }

    // Hash new password
    const saltRounds = 12;

    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update database
    await updateMerchantPasswordModel({
      merchantId,
      newPasswordHash,
    });

    // Success response
    return res.status(200).json({
      success: true,
      message: "Merchant account password updated successfully.",
    });
  } catch (error) {
    console.error("Update Merchant Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error. Unable to update password.",
    });
  }
};
