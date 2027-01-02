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
  // 1. Insert user account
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

  // 2. Insert buyer profile
  const profileQuery = `
    INSERT INTO buyer_profiles (user_id)
    VALUES ($1)
    RETURNING
      id,
      user_id,
      profile_picture,
      created_at,
      updated_at
  `;

  const profileResult = await client.query(profileQuery, [user.id]);

  const buyerProfile = profileResult.rows[0];

  // 3. Insert buyer address
  const addressQuery = `
    INSERT INTO buyer_addresses (
      buyer_id,
      delivery_city,
      street_address,
      is_default
    )
    VALUES ($1, $2, $3, TRUE)
    RETURNING
      id,
      buyer_id,
      delivery_city,
      street_address,
      is_default,
      created_at
  `;

  const addressResult = await client.query(addressQuery, [
    buyerProfile.id,
    deliveryCity,
    streetAddress?.trim() || null,
  ]);

  // 4. Return combined data
  return {
    ...user,
    profile: buyerProfile,
    address: addressResult.rows[0],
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
      bp.created_at AS profile_created_at,
      bp.updated_at AS profile_updated_at,

      COALESCE(
        JSON_AGG(
          JSON_BUILD_OBJECT(
            'id', ba.id,
            'address_label', ba.address_label,
            'recipient_name', ba.recipient_name,
            'contact_phone', ba.contact_phone,
            'delivery_city', ba.delivery_city,
            'area_thana', ba.area_thana,
            'street_address', ba.street_address,
            'postal_code', ba.postal_code,
            'is_default', ba.is_default,
            'created_at', ba.created_at,
            'updated_at', ba.updated_at
          )
          ORDER BY ba.is_default DESC, ba.created_at DESC
        ) FILTER (WHERE ba.id IS NOT NULL),
        '[]'::JSON
      ) AS buyer_addresses

    FROM users u

    INNER JOIN buyer_profiles bp
      ON bp.user_id = u.id

    LEFT JOIN buyer_addresses ba
      ON ba.buyer_id = bp.id

    WHERE u.id = $1
      AND u.role = 'buyer'

    GROUP BY
      u.id,
      bp.id;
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

    // 1. Verify buyer account and lock the row
    const buyerResult = await client.query(
      `
        SELECT id
        FROM users
        WHERE id = $1
          AND role = 'buyer'
        FOR UPDATE;
      `,
      [buyerId],
    );

    if (buyerResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    // 2. Update users table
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

      await client.query(
        `
          UPDATE users
          SET
            ${userUpdates.join(", ")},
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $${userValues.length}
            AND role = 'buyer';
        `,
        userValues,
      );
    }

    // 3. Update buyer_profiles table
    if (Object.prototype.hasOwnProperty.call(profileData, "avatarUrl")) {
      const profileResult = await client.query(
        `
          UPDATE buyer_profiles
          SET
            profile_picture = $1,
            updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $2;
        `,
        [profileData.avatarUrl, buyerId],
      );

      if (profileResult.rowCount === 0) {
        await client.query("ROLLBACK");
        return null;
      }
    }

    // 4. Update default buyer address delivery city
    if (Object.prototype.hasOwnProperty.call(profileData, "deliveryCity")) {
      const addressResult = await client.query(
        `
          UPDATE buyer_addresses
          SET
            delivery_city = $1,
            updated_at = CURRENT_TIMESTAMP
          WHERE buyer_id = (
            SELECT id
            FROM buyer_profiles
            WHERE user_id = $2
          )
          AND is_default = TRUE;
        `,
        [profileData.deliveryCity, buyerId],
      );

      if (addressResult.rowCount === 0) {
        await client.query("ROLLBACK");

        return {
          addressNotFound: true,
        };
      }
    }

    // 5. Retrieve updated buyer profile
    const result = await client.query(
      `
        SELECT
          u.id,
          u.full_name,
          u.email,
          u.mobile_phone,

          bp.id AS buyer_profile_id,
          bp.profile_picture,
          bp.created_at AS profile_created_at,
          bp.updated_at AS profile_updated_at,

          ba.id AS default_address_id,
          ba.delivery_city

        FROM users u

        INNER JOIN buyer_profiles bp
          ON bp.user_id = u.id

        LEFT JOIN buyer_addresses ba
          ON ba.buyer_id = bp.id
          AND ba.is_default = TRUE

        WHERE u.id = $1
          AND u.role = 'buyer';
      `,
      [buyerId],
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    // 6. Commit transaction
    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
