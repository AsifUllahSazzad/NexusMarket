import pool from "../config/db.js";

// Find admin by ID
export async function findAdminById(userId) {
  const result = await pool.query(
    `SELECT
       id,
       full_name,
       email,
       mobile_phone,
       role,
       created_at
     FROM users
     WHERE id = $1
       AND role = 'admin'`,
    [userId],
  );

  return result.rows[0] ?? null;
}

// Get all pending merchant applications for admin
export const getPendingApplicationsModel = async () => {
  const query = `
    SELECT
      ma.id,
      ma.user_id,
      ma.seller_type,
      ma.nid_number,
      ma.nid_front_url,
      ma.nid_back_url,
      ma.owner_photo_url,
      ma.trade_license_code,
      ma.trade_license_document_url,
      ma.status,
      ma.rejection_reason,
      ma.reviewed_by,
      ma.reviewed_at,
      ma.submitted_at,
      u.full_name,
      u.email,
      u.mobile_phone,
      u.role
    FROM merchant_applications AS ma
    INNER JOIN users AS u
      ON ma.user_id = u.id
    WHERE ma.status = $1
    ORDER BY ma.submitted_at ASC;
  `;

  const result = await pool.query(query, ["pending"]);

  return result.rows;
};

// Reject Merchant Application by Admin
export const rejectMerchantApplicationModel = async (
  applicationId,
  adminId,
  rejectionTitle,
  rejectionReason,
  requiredAction,
) => {
  console.log(rejectionTitle, rejectionReason, requiredAction);

  const query = `
    UPDATE merchant_applications
    SET
      status = 'rejected',
      reviewed_by = $2,
      reviewed_at = NOW(),

      rejection_title = $3,
      rejection_reason = $4,
      required_action = $5,

      updated_at = NOW()

    WHERE id = $1
      AND status = 'pending'

    RETURNING
      id,
      user_id,
      status,
      rejection_title,
      rejection_reason,
      required_action,
      reviewed_by,
      reviewed_at,
      submitted_at;
  `;

  const result = await pool.query(query, [
    applicationId,
    adminId,
    rejectionTitle,
    rejectionReason,
    requiredAction,
  ]);

  return result.rows[0] || null;
};

// Approve Merchant Application by Admin
export async function approveMerchantApplication(applicationId, adminId) {
  const query = `
    UPDATE merchant_applications  
    SET
      status = 'approved',
      reviewed_by = $2,
      reviewed_at = NOW(),
      rejection_reason = NULL
    WHERE id = $1
      AND status = 'pending'
    RETURNING id, user_id, seller_account_type, primary_product_category, status, reviewed_by, reviewed_at;
  `;

  const result = await pool.query(query, [applicationId, adminId]);

  return result.rows[0] || null;
}
