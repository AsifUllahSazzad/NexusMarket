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
      u.mobile_phone,
      u.updated_at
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

// Update User Data (User Data)
export const updateMerchantAccountModel = async (client, merchantData) => {
  const { merchantId, ownerName, email, phone, passwordHash } = merchantData;

  const result = await client.query(
    `
      UPDATE users
      SET
        full_name = $1,
        email = $2,
        mobile_phone = $3,
        password_hash = COALESCE($4, password_hash),
        updated_at = NOW()
      WHERE id = $5
        AND role = 'merchant'
      RETURNING
        id,
        full_name,
        email,
        mobile_phone,
        role,
        updated_at
    `,
    [ownerName, email, phone, passwordHash || null, merchantId],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

// Find Rejected Merchant Application by Merchant ID
export const findRejectedMerchantApplicationModel = async (
  client,
  merchantId,
) => {
  const result = await client.query(
    `
      SELECT id, status
      FROM merchant_applications
      WHERE user_id = $1
      FOR UPDATE
    `,
    [merchantId],
  );

  if (result.rowCount === 0) {
    return { notFound: true };
  }

  const application = result.rows[0];

  if (application.status !== "rejected") {
    return {
      conflict: true,
      currentStatus: application.status,
    };
  }

  return {
    applicationId: application.id,
    status: application.status,
  };
};

// Update Merchant Application (Merchant Data)
export const updateMerchantApplicationModel = async (client, merchantData) => {
  const {
    applicationId,
    sellerType,
    nidNumber,
    nidFrontUrl,
    nidBackUrl,
    ownerPhotoUrl,
    tradeLicenseCode,
    tradeLicenseDocumentUrl,
  } = merchantData;

  const result = await client.query(
    `
      UPDATE merchant_applications
      SET
        seller_type = $1,
        nid_number = $2,
        nid_front_url = $3,
        nid_back_url = $4,
        owner_photo_url = $5,
        trade_license_code = $6,
        trade_license_document_url = $7,
        status = 'pending',
        rejection_title = NULL,
        rejection_reason = NULL,
        required_action = NULL,
        reviewed_by = NULL,
        reviewed_at = NULL,
        submitted_at = NOW(),
        updated_at = NOW()
      WHERE id = $8
      RETURNING
        id,
        user_id,
        seller_type,
        nid_number,
        trade_license_code,
        status,
        submitted_at
    `,
    [
      sellerType,
      nidNumber,
      nidFrontUrl,
      nidBackUrl,
      ownerPhotoUrl,
      tradeLicenseCode,
      tradeLicenseDocumentUrl,
      applicationId,
    ],
  );

  return result.rows[0] || null;
};

// Create Merchant Application Resubmission (Merchant Resubmission Data)
export const createMerchantApplicationResubmissionModel = async (
  client,
  merchantData,
) => {
  const {
    applicationId,
    sellerType,
    nidNumber,
    nidFrontUrl,
    nidBackUrl,
    ownerPhotoUrl,
    tradeLicenseCode,
    tradeLicenseDocumentUrl,
    complianceNote,
  } = merchantData;

  // Calculate next submission number
  const submissionNumberResult = await client.query(
    `
      SELECT COALESCE(MAX(submission_number), 1) + 1
        AS next_submission_number
      FROM merchant_application_resubmissions
      WHERE application_id = $1
    `,
    [applicationId],
  );

  const submissionNumber =
    submissionNumberResult.rows[0].next_submission_number;

  // Insert history
  const result = await client.query(
    `
      INSERT INTO merchant_application_resubmissions (
        application_id,
        submission_number,
        seller_type,
        nid_number,
        nid_front_url,
        nid_back_url,
        owner_photo_url,
        trade_license_code,
        trade_license_document_url,
        compliance_note,
        status
      )
      VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10, 'pending'
      )
      RETURNING
        id,
        application_id,
        submission_number,
        status,
        submitted_at
    `,
    [
      applicationId,
      submissionNumber,
      sellerType,
      nidNumber,
      nidFrontUrl,
      nidBackUrl,
      ownerPhotoUrl,
      tradeLicenseCode,
      tradeLicenseDocumentUrl,
      complianceNote || null,
    ],
  );

  return result.rows[0];
};

// Get Merchant Store (Merchant) - Find Merchant Store
export const hasMerchantStore = async (merchantId) => {
  const query = `
    SELECT *
    FROM merchant_stores
    WHERE merchant_id = $1;
  `;

  const result = await pool.query(query, [merchantId]);

  return result.rows[0] || null;
};

// Create Merchant Store Model (Merchant Store)
export const createMerchantStore = async (merchantId, storeProfileData) => {
  const {
    storeBanner,
    storeLogo,
    storeName,
    handle,
    tagline,
    description,
    email,
    phone,
    supportHours,
    address,
    city,
    postalCode,
  } = storeProfileData;

  console.log("Before");

  const query = `
    INSERT INTO merchant_stores (
      merchant_id,
      store_name,
      store_handle,
      tagline,
      description,
      logo_url,
      banner_url,
      contact_email,
      contact_phone,
      support_hours,
      address,
      city,
      postal_code
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12, $13
    )
    RETURNING *;
  `;

  const values = [
    merchantId,
    storeName,
    handle,
    tagline,
    description,
    storeLogo,
    storeBanner,
    email,
    phone,
    supportHours,
    address,
    city,
    postalCode,
  ];

  const { rows } = await pool.query(query, values);

  return rows[0];
};

// Update Merchant Store Profile
export const updateMerchantStoreProfileModel = async ({
  merchantId,
  updates,
}) => {
  const editableColumns = {
    storeName: "store_name",
    name: "store_name",

    storeLogo: "logo_url",
    logoUrl: "logo_url",

    storeBanner: "banner_url",
    bannerUrl: "banner_url",

    tagline: "tagline",
    description: "description",

    email: "contact_email",
    phone: "contact_phone",

    supportHours: "support_hours",
    address: "address",
    city: "city",
    postalCode: "postal_code",
  };

  const setClauses = [];
  const values = [];

  // Build dynamic UPDATE query
  for (const [field, column] of Object.entries(editableColumns)) {
    if (Object.hasOwn(updates, field)) {
      // Avoid duplicate database columns when aliases are supplied
      if (setClauses.some((clause) => clause.startsWith(`${column} =`))) {
        continue;
      }

      values.push(updates[field]);

      setClauses.push(`${column} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    throw new Error("No valid store profile fields provided.");
  }

  // Add merchant ID
  values.push(merchantId);

  const merchantIdPosition = values.length;

  const query = `
    UPDATE merchant_stores
    SET
      ${setClauses.join(", ")},
      updated_at = CURRENT_TIMESTAMP
    WHERE merchant_id = $${merchantIdPosition}
    RETURNING
      id,
      merchant_id AS "merchantId",
      store_name AS "name",
      store_handle AS "handle",
      tagline,
      description,
      logo_url AS "logoUrl",
      banner_url AS "bannerUrl",
      contact_email AS "email",
      contact_phone AS "phone",
      support_hours AS "supportHours",
      address,
      city,
      postal_code AS "postalCode",
      is_active AS "isActive",
      created_at AS "createdAt",
      updated_at AS "updatedAt";
  `;

  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

// Updated Merchant Model (name, phone)
export const updateMerchantAccountNameAndPhoneNumberModel = async ({
  userId,
  fullName,
  phone,
}) => {
  const query = `
    UPDATE users
    SET
      full_name = COALESCE($1, full_name),
      mobile_phone = COALESCE($2, mobile_phone),
      updated_at = NOW()
    WHERE id = $3
      AND role = 'merchant'
    RETURNING id, full_name, email, mobile_phone;
  `;

  const values = [fullName, phone, userId];

  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

// Find Merchant Password
export const getMerchantPasswordModel = async (merchantId) => {
  const query = `
    SELECT password_hash
    FROM users
    WHERE id = $1
      AND role = 'merchant'
    LIMIT 1
  `;

  const result = await pool.query(query, [merchantId]);

  return result.rows[0] || null;
};

// Update Merchant Password
export const updateMerchantPasswordModel = async ({
  merchantId,
  newPasswordHash,
}) => {
  const query = `
    UPDATE users
    SET
      password_hash = $1,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
      AND role = 'merchant'
    RETURNING id;
  `;

  const result = await pool.query(query, [newPasswordHash, merchantId]);

  return result.rows[0] || null;
};