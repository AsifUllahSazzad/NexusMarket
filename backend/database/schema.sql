-- Create users table
CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    full_name VARCHAR(150) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    mobile_phone VARCHAR(20) NOT NULL,

    password_hash TEXT NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'buyer'
        CHECK (role IN ('buyer', 'merchant', 'admin')),

    agreement_accepted BOOLEAN NOT NULL DEFAULT FALSE,

    agreement_accepted_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_user_agreement_timestamp
        CHECK (
            (agreement_accepted = FALSE AND agreement_accepted_at IS NULL)
            OR
            (agreement_accepted = TRUE AND agreement_accepted_at IS NOT NULL)
        )
);

CREATE UNIQUE INDEX users_email_lower_unique
ON users (LOWER(email));
-- -------------------------------

-- Merchant Application
CREATE TABLE merchant_applications (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL UNIQUE,

    -- Commercial Seller Information
    seller_type VARCHAR(50) NOT NULL,

    -- Identity Verification
    nid_number VARCHAR(30) UNIQUE NOT NULL,

    nid_front_url TEXT NOT NULL,

    nid_back_url TEXT NOT NULL,

    owner_photo_url TEXT NOT NULL,

    -- Business Verification
    trade_license_code VARCHAR(100) NOT NULL,

    trade_license_document_url TEXT,

    -- Application Review
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),

    rejection_title VARCHAR(255),

    rejection_reason TEXT,

    required_action TEXT,

    reviewed_by BIGINT,

    reviewed_at TIMESTAMPTZ,

    submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_merchant_application_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_merchant_application_reviewer
        FOREIGN KEY (reviewed_by)
        REFERENCES users(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_merchant_seller_type
    CHECK (
        seller_type IN (
            'Retailer / Reseller',
            'Wholesaler',
            'Manufacturer',
            'Brand Owner',
            'Authorized Distributor / Dealer',
            'Importer',
            'Other'
        )
    )
);

CREATE INDEX idx_merchant_applications_status
ON merchant_applications(status);

CREATE INDEX idx_merchant_applications_submitted_at
ON merchant_applications(submitted_at);
-- --------------------------------------------------------



-- -- Merchant application resubmissions
CREATE TABLE merchant_application_resubmissions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    application_id BIGINT NOT NULL,

    submission_number INTEGER NOT NULL,

    -- Submitted commercial information
    seller_type VARCHAR(50) NOT NULL,

    -- Submitted identity information
    nid_number VARCHAR(30) NOT NULL,

    nid_front_url TEXT NOT NULL,

    nid_back_url TEXT NOT NULL,

    owner_photo_url TEXT NOT NULL,

    -- Submitted business information
    trade_license_code VARCHAR(100) NOT NULL,

    trade_license_document_url TEXT,

    -- Merchant's explanation during resubmission
    compliance_note TEXT,

    -- Review information for this submission
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),

    rejection_title VARCHAR(255),

    rejection_reason TEXT,

    required_action TEXT,

    reviewed_by BIGINT,

    reviewed_at TIMESTAMPTZ,

    submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_submission_application
        FOREIGN KEY (application_id)
        REFERENCES merchant_applications(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_submission_reviewer
        FOREIGN KEY (reviewed_by)
        REFERENCES users(id)
        ON DELETE SET NULL,

    CONSTRAINT uq_application_submission_number
        UNIQUE (application_id, submission_number),

    CONSTRAINT chk_submission_seller_type
        CHECK (
            seller_type IN (
                'Retailer / Reseller',
                'Wholesaler',
                'Manufacturer',
                'Brand Owner',
                'Authorized Distributor / Dealer',
                'Importer',
                'Other'
            )
        )
);



CREATE INDEX idx_resubmissions_application_id
ON merchant_application_resubmissions(application_id);

CREATE INDEX idx_resubmissions_status
ON merchant_application_resubmissions(status);

CREATE INDEX idx_resubmissions_submitted_at
ON merchant_application_resubmissions(submitted_at);



-- -- ------------------------------------------

-- Merchant Store Profile
CREATE TABLE merchant_stores (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    -- Merchant Relationship
    merchant_id BIGINT NOT NULL UNIQUE,

    -- Store Information
    store_name VARCHAR(150) NOT NULL,

    store_handle VARCHAR(100) NOT NULL UNIQUE,

    tagline VARCHAR(255),

    description TEXT,

    -- Store Branding
    logo_url TEXT,

    banner_url TEXT,

    -- Store Contact Information
    contact_email VARCHAR(255),

    contact_phone VARCHAR(20),

    support_hours VARCHAR(150),

    -- Store Address
    address TEXT,

    city VARCHAR(100),

    postal_code VARCHAR(20),

    -- Store Status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Foreign Key
    CONSTRAINT fk_merchant_store_user
        FOREIGN KEY (merchant_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    -- Store Handle Validation
    CONSTRAINT chk_store_handle
CHECK (
    store_handle ~ '^@[a-z0-9]+(_[a-z0-9]+)*$'
)
);

CREATE INDEX idx_merchant_stores_merchant_id
ON merchant_stores(merchant_id);

CREATE INDEX idx_merchant_stores_city
ON merchant_stores(city);

-- --------------------------------------------------


-- -- Merchant Products
CREATE TABLE products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    -- Merchant Relationship
    merchant_id BIGINT NOT NULL,

    -- Product Information
    name VARCHAR(255) NOT NULL,

    sku VARCHAR(100) NOT NULL,

    category VARCHAR(100) NOT NULL,

    description TEXT NOT NULL,

    -- Product Image
    image_url TEXT,

    -- Pricing (BDT)
    price_bdt NUMERIC(12, 2) NOT NULL,

    -- Inventory Management
    stock INTEGER NOT NULL DEFAULT 0,

    -- Product Listing Status
    listing_status VARCHAR(20) NOT NULL DEFAULT 'Draft'
        CHECK (
            listing_status IN ('Active', 'Draft', 'Archived')
        ),

    -- Sales Information
    sold_30d INTEGER NOT NULL DEFAULT 0,

    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Foreign Key
    CONSTRAINT fk_product_merchant
        FOREIGN KEY (merchant_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    -- Unique SKU per merchant
    CONSTRAINT uq_merchant_product_sku
        UNIQUE (merchant_id, sku),

    -- Validation
    CONSTRAINT chk_product_price
        CHECK (price_bdt > 0),

    CONSTRAINT chk_product_stock
        CHECK (stock >= 0),

    CONSTRAINT chk_product_sold_30d
        CHECK (sold_30d >= 0),

    CONSTRAINT chk_product_name
        CHECK (LENGTH(TRIM(name)) > 0),

    CONSTRAINT chk_product_sku
        CHECK (LENGTH(TRIM(sku)) > 0),

    CONSTRAINT chk_product_category
        CHECK (LENGTH(TRIM(category)) > 0)
);


CREATE INDEX idx_products_merchant_id
ON products(merchant_id);

CREATE INDEX idx_products_category
ON products(category);

CREATE INDEX idx_products_listing_status
ON products(listing_status);

CREATE INDEX idx_products_created_at
ON products(created_at);

CREATE INDEX idx_products_merchant_status
ON products(merchant_id, listing_status);

-------------------------------------- End


-- Buyer Profile
CREATE TABLE buyer_profiles (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL UNIQUE,

    -- Profile Information
    profile_picture TEXT DEFAULT NULL,

    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Foreign Key
    CONSTRAINT fk_buyer_profile_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_buyer_profiles_user_id
ON buyer_profiles(user_id);
-- ----------------------------------------------------

-- Buyer Addresses
CREATE TABLE buyer_addresses (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    -- Buyer Relationship
    buyer_id BIGINT NOT NULL,

    -- Address Information
    address_label VARCHAR(50),

    recipient_name VARCHAR(150),

    contact_phone VARCHAR(20),

    -- Location Information
    delivery_city VARCHAR(100) NOT NULL,

    area_thana VARCHAR(150),

    -- Detailed Address
    street_address TEXT,

    postal_code VARCHAR(20),

    -- Default Address
    is_default BOOLEAN NOT NULL DEFAULT FALSE,

    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Foreign Key
    CONSTRAINT fk_buyer_address_profile
        FOREIGN KEY (buyer_id)
        REFERENCES buyer_profiles(id)
        ON DELETE CASCADE,

    -- Validation
    CONSTRAINT chk_address_label
        CHECK (
            address_label IS NULL
            OR LENGTH(TRIM(address_label)) > 0
        ),

    CONSTRAINT chk_recipient_name
        CHECK (
            recipient_name IS NULL
            OR LENGTH(TRIM(recipient_name)) > 0
        ),

    CONSTRAINT chk_contact_phone
        CHECK (
            contact_phone IS NULL
            OR LENGTH(TRIM(contact_phone)) > 0
        ),

    CONSTRAINT chk_delivery_city
        CHECK (LENGTH(TRIM(delivery_city)) > 0),

    CONSTRAINT chk_area_thana
        CHECK (
            area_thana IS NULL
            OR LENGTH(TRIM(area_thana)) > 0
        ),

    CONSTRAINT chk_street_address
        CHECK (
            street_address IS NULL
            OR LENGTH(TRIM(street_address)) > 0
        )
);

-- Indexes
CREATE INDEX idx_buyer_addresses_buyer_id
ON buyer_addresses(buyer_id);

CREATE INDEX idx_buyer_addresses_delivery_city
ON buyer_addresses(delivery_city);

-- Only one default address per buyer
CREATE UNIQUE INDEX idx_buyer_addresses_default
ON buyer_addresses(buyer_id)
WHERE is_default = TRUE;
-- ---------------------------------------------------


--   -----------------------Check------------------------
SELECT * FROM users;
SELECT * FROM merchant_applications;
select * from merchant_application_resubmissions;
SELECT * FROM merchant_stores;
SELECT * FROM products;
SELECT * FROM buyer_profiles;
SELECT * FROM buyer_addresses;


DELETE FROM users WHERE email = 'asif@gmail.com';


-- Delete all data from the tables
DELETE FROM users;
DELETE FROM merchant_applications;
DELETE FROM merchant_application_resubmissions;
DELETE FROM merchant_stores;
DELETE FROM products;
DELETE FROM buyer_profiles;

-- Drop the tables
DROP TABLE users CASCADE;
DROP TABLE merchant_applications CASCADE;
DROP TABLE merchant_application_resubmissions CASCADE;
DROP TABLE merchant_stores CASCADE;
DROP TABLE products CASCADE;
DROP TABLE buyer_profiles CASCADE;
DROP TABLE buyer_addresses CASCADE;