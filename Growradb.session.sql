DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS otps;

-- 1. Users Table (Stores Login Info)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    mobile VARCHAR(15) UNIQUE NOT NULL,
    country VARCHAR(50) DEFAULT 'India',
    password_hash VARCHAR(255) NOT NULL, -- We store the password here
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. OTP Table (Temporary storage for signup verification)
CREATE TABLE otps (
    email VARCHAR(100) PRIMARY KEY,
    otp_code VARCHAR(10) NOT NULL,
    expires_at TIMESTAMP NOT NULL
);

-- WARNING: This deletes all users to ensure a clean test run
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE otps CASCADE;