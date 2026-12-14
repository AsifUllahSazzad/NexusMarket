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

    rejection_reason TEXT,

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
            'retailer',
            'wholesaler',
            'manufacturer',
            'brand_owner',
            'distributor',
            'importer',
            'other'
        )
    )
);

CREATE INDEX idx_merchant_applications_status
ON merchant_applications(status);

CREATE INDEX idx_merchant_applications_submitted_at
ON merchant_applications(submitted_at);
-- --------------------------------------------------------



-- -- Merchant application document
-- CREATE TABLE merchant_application_documents (
--     id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

--     application_id BIGINT NOT NULL,

--     document_type VARCHAR(50) NOT NULL,

--     document_number VARCHAR(100),

--     file_url TEXT NOT NULL,

--     file_name VARCHAR(255),

--     mime_type VARCHAR(100),

--     file_size_bytes BIGINT,

--     verification_status VARCHAR(20) NOT NULL DEFAULT 'pending'
--         CHECK (
--             verification_status IN (
--                 'pending',
--                 'verified',
--                 'rejected'
--             )
--         ),

--     rejection_reason TEXT,

--     reviewed_by BIGINT,

--     reviewed_at TIMESTAMPTZ,

--     uploaded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

--     updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

--     CONSTRAINT fk_application_documents_application
--         FOREIGN KEY (application_id)
--         REFERENCES merchant_applications(id)
--         ON DELETE CASCADE,

--     CONSTRAINT fk_application_documents_reviewer
--         FOREIGN KEY (reviewed_by)
--         REFERENCES users(id)
--         ON DELETE SET NULL,

--     CONSTRAINT chk_document_type
--         CHECK (
--             document_type IN (
--                 'nid_front',
--                 'nid_back',
--                 'trade_license',
--                 'owner_photo',
--                 'business_registration',
--                 'other'
--             )
--         ),

--     CONSTRAINT chk_document_file_size
--         CHECK (
--             file_size_bytes IS NULL
--             OR file_size_bytes > 0
--         )
-- );
-- -- ------------------------------------------




--   -----------------------Check------------------------
SELECT * FROM users;
SELECT * FROM merchant_applications;
select * from merchant_application_submissions;
SELECT * FROM buyer_profiles;
SELECT * FROM products;
SELECT * FROM merchant_stores;


-- Delete all data from the tables
DELETE FROM users;
DELETE FROM merchant_applications;
DELETE FROM merchant_application_submissions;
DELETE FROM buyer_profiles;
DELETE FROM products;
DELETE FROM merchant_stores;

-- Drop the tables
DROP TABLE users CASCADE;
DROP TABLE merchant_applications CASCADE;
DROP TABLE merchant_application_submissions CASCADE;
DROP TABLE buyer_profiles CASCADE;
DROP TABLE products CASCADE;
DROP TABLE merchant_stores CASCADE;