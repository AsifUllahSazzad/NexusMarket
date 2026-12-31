import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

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

// Login customer & merchant account
export async function loginAccount(req, res) {
  console.log(req.body);

  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;
    const accountType = req.body.accountType;

    // Validate Request
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and Password are required.",
      });
    }

    if (!["buyer", "merchant"].includes(accountType)) {
      return res.status(400).json({
        message: "Invalid account type.",
      });
    }

    // Find user by email
    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role
           FROM users
           WHERE email = $1
           LIMIT 1`,
      [email],
    );

    const user = result.rows[0];

    // Verify password
    if (
      !user ||
      !user.password_hash ||
      !(await bcrypt.compare(password, user.password_hash))
    ) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Determine actual account type
    let actualRole = user.role;
    let applicationStatus = null;
    let hasStore = false;

    if (user.role !== "admin") {
      const merchantResult = await pool.query(
        `SELECT status
            FROM merchant_applications
            WHERE user_id = $1
            ORDER BY submitted_at DESC
            LIMIT 1`,
        [user.id],
      );

      if (merchantResult.rows.length > 0) {
        actualRole = "merchant";
        applicationStatus = merchantResult.rows[0].status;
      } else {
        actualRole = "buyer";
      }
    }

    // Verify selected account type
    if (actualRole !== accountType) {
      return res.status(403).json({
        message: `This account cannot log in as ${accountType}.`,
      });
    }

    // Check merchant store
    if (actualRole === "merchant" && applicationStatus === "approved") {
      const storeResult = await pool.query(
        `SELECT id
             FROM merchant_stores
             WHERE merchant_id = $1
             LIMIT 1`,
        [user.id],
      );

      hasStore = storeResult.rows.length > 0;
    }

    // Generate JWT
    const token = jwt.sign(
      {
        role: actualRole,
      },
      process.env.JWT_SECRET,
      {
        subject: String(user.id),
        expiresIn: "10h",
      },
    );

    // Return response
    return res.status(200).json({
      success: true,
      message: "Login successful",

      token,

      user: {
        id: String(user.id),
        full_name: user.full_name,
        email: user.email,
        role: actualRole,
      },

      merchantApplicationStatus: applicationStatus,
      hasStore,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
}
