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

// Update buyer profile model

export const updateBuyerProfileModel = async (buyerId, profileData) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Verify buyer account
    const buyerResult = await client.query(
      `
        SELECT id
        FROM users
        WHERE id = $1 AND role = 'buyer'
        FOR UPDATE;
      `,
      [buyerId],
    );

    if (buyerResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    // 2. Update users table dynamically
    const userFields = {
      fullName: "full_name",
      email: "email",
      phone: "mobile_phone",
    };

    const userUpdates = [];
    const userValues = [];

    for (const [field, column] of Object.entries(userFields)) {
      if (Object.prototype.hasOwnProperty.call(profileData, field)) {
        userValues.push(profileData[field]);
        userUpdates.push(`${column} = $${userValues.length}`);
      }
    }

    if (userUpdates.length > 0) {
      userValues.push(buyerId);

      const userQuery = `
        UPDATE users
        SET
          ${userUpdates.join(", ")},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $${userValues.length}
          AND role = 'buyer';
      `;

      await client.query(userQuery, userValues);
    }

    // 3. Update buyer_profiles dynamically
    const profileFields = {
      deliveryCity: "delivery_city",
      avatarUrl: "profile_picture",
    };

    const profileUpdates = [];
    const profileValues = [];

    for (const [field, column] of Object.entries(profileFields)) {
      if (Object.prototype.hasOwnProperty.call(profileData, field)) {
        profileValues.push(profileData[field]);
        profileUpdates.push(`${column} = $${profileValues.length}`);
      }
    }

    if (profileUpdates.length > 0) {
      profileValues.push(buyerId);

      const profileQuery = `
        UPDATE buyer_profiles
        SET
          ${profileUpdates.join(", ")},
          updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $${profileValues.length};
      `;

      const profileUpdateResult = await client.query(
        profileQuery,
        profileValues,
      );

      if (profileUpdateResult.rowCount === 0) {
        await client.query("ROLLBACK");
        return null;
      }
    }

    // 4. Get updated buyer profile
    const result = await client.query(
      `
        SELECT
          u.id,
          u.full_name,
          u.email,
          u.mobile_phone,
          bp.delivery_city,
          bp.profile_picture
        FROM users u
        INNER JOIN buyer_profiles bp
          ON bp.user_id = u.id
        WHERE u.id = $1
          AND u.role = 'buyer';
      `,
      [buyerId],
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    // 5. Commit transaction
    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
