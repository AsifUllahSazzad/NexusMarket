import pool from "../config/db.js";

// Create Merchant Application Model
export const createMerchantUser = async (client, merchantData) => {
  const { fullLegalName, email, phone, passwordHash } = merchantData;

  const userQuery = `
    INSERT INTO users (
      full_name,
      email,
      mobile_phone,
      password_hash,
      role,
      agreement_accepted,
      agreement_accepted_at
    )
    VALUES ($1, $2, $3, $4, 'merchant', TRUE, CURRENT_TIMESTAMP)
    RETURNING
      id,
      full_name,
      email,
      mobile_phone,
      role,
      created_at;
  `;

  const userResult = await client.query(userQuery, [
    fullLegalName.trim(),
    email.trim().toLowerCase(),
    phone.trim(),
    passwordHash,
  ]);

  return userResult.rows[0];
};

export const createMerchantApplication = async (client, merchantData) => {
  const {
    userId,
    sellerType,
    nidNumber,
    tradeLicenseNumber,
    nidFrontUrl,
    nidBackUrl,
    ownerPhotoUrl,
    tradeLicenseDocumentUrl,
  } = merchantData;


  const applicationQuery = `
     INSERT INTO merchant_applications (
      user_id,
      seller_type,
      nid_number,
      nid_front_url,
      nid_back_url,
      owner_photo_url,
      trade_license_code,
      trade_license_document_url,
      status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
    RETURNING
      id AS application_id,
      user_id,
      seller_type,
      status,
      submitted_at;
  `;

  const applicationResult = await client.query(applicationQuery, [
    userId,
    sellerType.trim(),
    nidNumber.trim(),
    nidFrontUrl,
    nidBackUrl,
    ownerPhotoUrl,
    tradeLicenseNumber.trim(),
    tradeLicenseDocumentUrl || null,
  ]);


  return applicationResult.rows[0];
};

// Get Merchant Application by User ID
export const findMerchantApplicationByUserId = async (merchantId) => {
  const query = `
    SELECT
      ma.*,
      u.full_name,
      u.email,
      u.mobile_phone
    FROM merchant_applications ma
    INNER JOIN users u
      ON u.id = ma.user_id
    WHERE ma.user_id = $1
    ORDER BY ma.id DESC
    LIMIT 1
  `;

  const result = await pool.query(query, [merchantId]);

  return result.rows[0] || null;
};

// // Resubmit Merchant Application
// export const resubmitMerchantApplication = async (
//   userId,
//   applicationId,
//   payload,
// ) => {
//   const client = await pool.connect();

//   try {
//     // 1. Start transaction
//     await client.query("BEGIN");

//     // 2. Find application and verify ownership
//     const applicationResult = await client.query(
//       `
//         SELECT
//           ma.id,
//           ma.user_id,
//           ma.status,
//           u.full_name,
//           u.mobile_phone
//         FROM merchant_applications ma
//         JOIN users u ON u.id = ma.user_id
//         WHERE ma.id = $1
//           AND ma.user_id = $2
//         FOR UPDATE OF ma
//       `,
//       [applicationId, userId],
//     );

//     if (applicationResult.rows.length === 0) {
//       const error = new Error("Merchant application not found.");
//       error.statusCode = 404;
//       throw error;
//     }

//     const application = applicationResult.rows[0];

//     // 3. Only rejected applications can be resubmitted
//     if (application.status !== "rejected") {
//       const error = new Error("Only rejected applications can be resubmitted.");
//       error.statusCode = 400;
//       throw error;
//     }

//     // 4. Calculate next submission version
//     const versionResult = await client.query(
//       `
//         SELECT COALESCE(MAX(version), 0) + 1 AS next_version
//         FROM merchant_application_submissions
//         WHERE application_id = $1
//       `,
//       [applicationId],
//     );

//     const nextVersion = versionResult.rows[0].next_version;

//     // 5. Insert new submission history
//     await client.query(
//       `
//         INSERT INTO merchant_application_submissions (
//           application_id,
//           version,
//           owner_name,
//           seller_account_type,
//           primary_product_category,
//           trade_license_code,
//           mobile_phone,
//           compliance_note
//         )
//         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
//       `,
//       [
//         applicationId,
//         nextVersion,
//         payload.ownerName,
//         payload.accountType,
//         payload.category,
//         payload.tradeLicense,
//         payload.phone,
//         payload.complianceNote || null,
//       ],
//     );

//     // 6. Update the current application
//     await client.query(
//       `
//         UPDATE merchant_applications
//         SET
//           seller_account_type = $1,
//           primary_product_category = $2,
//           trade_license_code = $3,
//           status = 'pending',
//           reviewed_by = NULL,
//           reviewed_at = NULL,
//           rejection_reason = NULL
//         WHERE id = $4
//           AND user_id = $5
//       `,
//       [
//         payload.accountType,
//         payload.category,
//         payload.tradeLicense,
//         applicationId,
//         userId,
//       ],
//     );

//     // 7. Get the updated application
//     const updatedResult = await client.query(
//       `
//         SELECT
//           ma.id AS application_id,
//           ma.user_id,
//           u.full_name AS owner_name,
//           u.role AS role,
//           ma.seller_account_type AS account_type,
//           ma.primary_product_category AS category,
//           ma.trade_license_code AS trade_license,
//           u.mobile_phone AS phone,
//           ma.status,
//           ma.rejection_reason,
//           ma.reviewed_at,
//           ma.created_at
//         FROM merchant_applications ma
//         JOIN users u ON u.id = ma.user_id
//         WHERE ma.id = $1
//       `,
//       [applicationId],
//     );

//     // 8. Commit transaction
//     await client.query("COMMIT");

//     return {
//       application: updatedResult.rows[0],
//       version: nextVersion,
//     };
//   } catch (error) {
//     // Roll back if anything fails
//     await client.query("ROLLBACK");

//     throw error;
//   } finally {
//     // Always release database connection
//     client.release();
//   }
// };

// // Create merchant store
// export const createMerchantStore = async (merchantId, storeProfileData) => {
//   const {
//     storeBanner,
//     storeLogo,
//     storeName,
//     handle,
//     tagline,
//     description,
//     email,
//     phone,
//     supportHours,
//     address,
//     city,
//     postalCode,
//   } = storeProfileData;


//   const query = `
//   INSERT INTO merchant_stores (
//       merchant_id,
//       store_banner,
//       store_logo,
//       store_name,
//       store_handle,
//       tagline,
//       description,
//       contact_email,
//       contact_phone,
//       support_hours,
//       address,
//       city,
//       postal_code
//     )
//     VALUES (
//       $1, $2, $3, $4, $5, $6,
//       $7, $8, $9, $10, $11, $12, $13
//     )
//     RETURNING *;
//   `;

//   const values = [
//     merchantId,
//     storeBanner,
//     storeLogo,
//     storeName,
//     handle,
//     tagline || null,
//     description || null,
//     email,
//     phone,
//     supportHours || null,
//     address,
//     city,
//     postalCode,
//   ];

//   const result = await pool.query(query, values);

//   return result.rows[0] || null;
// };

// // Find Single Merchant Store
// export const findMerchantStore = async (merchantId) => {
//   const query = `
//     SELECT *
//     FROM merchant_stores
//     WHERE merchant_id = $1;
//   `;

//   const result = await pool.query(query, [merchantId]);

//   return result.rows[0] || null;
// };

// // Get Merchant Store
// export const hasMerchantStore = async (merchantId) => {
//   const query = `
//     SELECT *
//     FROM merchant_stores
//     WHERE merchant_id = $1;
//   `;

//   const result = await pool.query(query, [merchantId]);

//   return result.rows[0] || null;
// };

// // Updated user model
// export const updateProfileModel = async (userId, owner_name, phone) => {
//   const query = `
//   UPDATE users
//     SET
//       full_name = COALESCE($1, full_name),
//       mobile_phone = COALESCE($2, mobile_phone)
//     WHERE id = $3
//     RETURNING id, full_name, mobile_phone, email;
//   `;

//   const result = await pool.query(query, [
//     owner_name ?? null,
//     phone ?? null,
//     userId,
//   ]);

//   return result.rows[0];
// };

// // Get current user's password hash
// export const findUserPasswordById = async (userId) => {
//   const query = `
//      SELECT password_hash
//     FROM users
//     WHERE id = $1;
//   `;

//   const { rows } = await pool.query(query, [userId]);

//   return rows[0] || null;
// };

// // Update user's password
// export const updateUserPassword = async (userId, passwordHash) => {
//   const query = `
//   UPDATE users
//     SET
//       password_hash = $1,
//       password_changed_at = NOW()
//     WHERE id = $2
//     RETURNING password_changed_at;
//   `;

//   const { rows } = await pool.query(query, [passwordHash, userId]);

//   return rows[0] || null;
// };
