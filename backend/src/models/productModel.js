import pool from "../config/db.js";

// Create Product Data -> Model
export const createProductModel = async (merchantId, productData) => {
  const {
    productName,
    sku,
    imageUrl,
    description,
    category,
    price,
    stockQuantity,
    status,
  } = productData;

  const query = `
    INSERT INTO products (
      merchant_id,
      name,
      sku,
      category,
      description,
      image_url,
      price_bdt,
      stock,
      listing_status
    )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING
        id,
        name,
        sku,
        category,
        description,
        image_url AS "imageUrl",
        price_bdt AS "priceBDT",
        stock,
        listing_status AS "listingStatus",
        0 AS "sold30d",
        created_at AS "createdAt";
        `;

  const values = [
    merchantId,
    productName,
    sku,
    category,
    description,
    imageUrl,
    price,
    stockQuantity,
    status || "Draft",
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};

// Get all products belonging to a merchant
export const getMerchantProductsModel = async (merchantId) => {
  const query = `
    SELECT
      *
    FROM products
    WHERE merchant_id = $1
    ORDER BY created_at DESC
  `;

  const { rows } = await pool.query(query, [merchantId]);

  return rows;
};

// Update Product Status - Merchant Product Listing Status
export const updateProductListingStatusModel = async (
  merchantId,
  productId,
  listingStatus,
) => {
  const query = `
    UPDATE products
    SET
      listing_status = $1,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
      AND merchant_id = $3
    RETURNING id, listing_status;
  `;

  const { rows } = await pool.query(query, [
    listingStatus,
    productId,
    merchantId,
  ]);

  return rows[0] || null;
};

// Update Product Stock - Merchant Product Stock
export const updateMerchantProductStockModel = async (
  merchantId,
  productId,
  change,
) => {
  const query = `
    UPDATE products
       SET stock = GREATEST(0, stock + $1),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
         AND merchant_id = $3
       RETURNING id, stock
  `;

  const values = [change, productId, merchantId];

  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

// Update an existing merchant product - Model
export const updateMerchantProductModel = async ({
  productId,
  merchantId,
  updates,
}) => {
  const {
    productName,
    sku,
    category,
    price,
    stockQuantity,
    description,
    imageUrl,
    listingStatus,
  } = updates;

  const query = `
    UPDATE products
    SET
      name = $1,
      sku = $2,
      category = $3,
      description = $4,
      image_url = $5,
      price_bdt = $6,
      stock = $7,
      listing_status = $8
    WHERE id = $9
      AND merchant_id = $10
    RETURNING
      id,
      name,
      sku,
      category,
      description,
      image_url AS "imageUrl",
      price_bdt,
      stock,
      listing_status AS "listingStatus";
  `;

  const values = [
    productName,
    sku,
    category,
    description,
    imageUrl,
    price,
    stockQuantity,
    listingStatus,
    productId,
    merchantId,
  ];

  const result = await pool.query(query, values);

  if (result.rowCount === 0) {
    return null;
  }

  const product = result.rows[0];

  return {
    id: String(product.id),
    name: product.name,
    sku: product.sku,
    category: product.category,
    priceBDT: Number(product.price_bdt),
    stock: Number(product.stock),
    description: product.description,
    imageUrl: product.imageUrl,
    listingStatus: product.listingStatus,
  };
};

// // Delete Single Product
// export const deleteProduct = async (productId, merchantId) => {
//   const query = `
//     DELETE FROM products
//     WHERE id = $1
//       AND merchant_id = $2
//     RETURNING id;
//   `;

//   const result = await pool.query(query, [productId, merchantId]);

//   return result.rows[0] || null;
// };

// // Get one product belonging to a merchant -> Not use
// export const getProductById = async (productId, merchantId) => {
//   const query = `
//     SELECT *
//     FROM products
//     WHERE id = $1
//       AND merchant_id = $2
//     LIMIT 1
//   `;

//   const { rows } = await pool.query(query, [productId, merchantId]);

//   return rows[0] || null;
// };
