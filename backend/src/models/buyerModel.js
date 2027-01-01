import pool from "../config/db.js";

// Create buyer account and profile
export const createBuyerAccountModel = async (
  client,
  fullName,
  email,
  phone,
  passwordHash,
  deliveryCity,
  streetAddress,
  agreed,
) => {
  // Insert user account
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
    VALUES (
      $1, $2, $3, $4, 'buyer', $5,
      CASE WHEN $5 = TRUE THEN CURRENT_TIMESTAMP ELSE NULL END
    )
    RETURNING
      id,
      full_name,
      email,
      mobile_phone,
      role,
      agreement_accepted,
      created_at
  `;

  const userResult = await client.query(userQuery, [
    fullName,
    email,
    phone,
    passwordHash,
    agreed,
  ]);

  const user = userResult.rows[0];

  // Insert buyer profile
  const profileQuery = `
    INSERT INTO buyer_profiles (
      user_id,
      delivery_city,
      street_address
    )
    VALUES ($1, $2, $3)
    RETURNING
      id,
      user_id,
      delivery_city,
      street_address,
      created_at
  `;

  const profileResult = await client.query(profileQuery, [
    user.id,
    deliveryCity,
    streetAddress,
  ]);

  // Return combined data
  return {
    ...user,
    profile: profileResult.rows[0],
  };
};

// Get Single buyer profile model
export const findBuyerProfileByIdModel = async (userId) => {
  const result = await pool.query(
    `
    SELECT
      u.id AS user_id,
      u.full_name,
      u.email,
      u.mobile_phone,
      u.role,
      u.created_at AS account_created_at,
      u.updated_at AS account_updated_at,

      bp.id AS buyer_profile_id,
      bp.profile_picture AS buyer_profile_picture,
      bp.delivery_city,
      bp.street_address,
      bp.created_at AS profile_created_at,
      bp.updated_at AS profile_updated_at

    FROM users u

    INNER JOIN buyer_profiles bp
      ON bp.user_id = u.id

    WHERE u.id = $1
      AND u.role = 'buyer'
    `,
    [userId],
  );

  return result.rows[0] || null;
};
