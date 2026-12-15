import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  approveMerchantApplication,
  findAdminById,
  getPendingApplicationsModel,
  rejectMerchantApplicationModel,
} from "../models/adminModel.js";

// Get admin profile
export async function getAdminProfile(req, res, next) {
  try {
    const admin = await findAdminById(req.user.id);

    if (!admin) {
      return res.status(404).json({
        message: "Admin profile not found",
      });
    }

    return res.status(200).json({
      message: "Admin profile retrieved successfully",
      admin,
    });
  } catch (error) {
    next(error);
  }
}

// Get pending merchant applications
export const getPendingApplicationsController = async (req, res, next) => {
  try {
    const applications = await getPendingApplicationsModel();

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// Reject merchant application
export const rejectApplicationController = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const adminId = req.user?.id;

    // Safely read request body
    const { rejectionTitle, reason, requiredAction } = req.body || {};

    // Admin authentication
    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required.",
      });
    }

    // Validate application ID
    if (!/^\d+$/.test(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    // Default rejection title
    const title =
      typeof rejectionTitle === "string" && rejectionTitle.trim()
        ? rejectionTitle.trim()
        : "Identity & Business Document Verification Failed";

    // Default rejection reason
    const rejectionReason =
      typeof reason === "string" && reason.trim()
        ? reason.trim()
        : "The submitted documents do not meet our verification standards. Please ensure that all documents are clear, valid, and up-to-date.";

    // Default required action
    const action =
      typeof requiredAction === "string" && requiredAction.trim()
        ? requiredAction.trim()
        : "Please upload a clear, complete, and valid trade license and government-issued identity document.";

    // Validate lengths
    if (title.length > 255) {
      return res.status(400).json({
        success: false,
        message: "Rejection title cannot exceed 255 characters.",
      });
    }

    if (rejectionReason.length > 1000 || action.length > 1000) {
      return res.status(400).json({
        success: false,
        message:
          "Rejection reason and required action cannot exceed 1000 characters.",
      });
    }

    const application = await rejectMerchantApplicationModel(
      applicationId,
      adminId,
      title,
      rejectionReason,
      action,
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Pending application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Merchant application rejected successfully.",
      data: application,
    });
  } catch (error) {
    console.error("Reject application error:", error);
    next(error);
  }
};

// Approve application
export const approveApplicationController = async (req, res, next) => {
  try {
    const { applicationId } = req.params;

    console.log("->applicationID", applicationId);

    const application = await approveMerchantApplication(
      applicationId,
      req.user.id,
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Pending application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Merchant application approved successfully.",
      data: application,
    });
  } catch (error) {
    // console.log("hi")
    next(error);
  }
};

// Login admin profile
export const loginAdminProfile = async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    const password = req.body.password;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Find admin account only
    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role
       FROM users
       WHERE email = $1 AND role = 'admin'`,
      [email],
    );

    const admin = result.rows[0];

    // Verify admin credentials
    if (
      !admin ||
      !admin.password_hash ||
      !(await bcrypt.compare(password, admin.password_hash))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password.",
      });
    }

    // Generate Admin JWT
    const token = jwt.sign(
      {
        role: "admin",
      },
      process.env.JWT_SECRET,
      {
        subject: String(admin.id),
        expiresIn: "10h",
      },
    );

    // Send response
    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      user: {
        id: admin.id,
        name: admin.full_name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
