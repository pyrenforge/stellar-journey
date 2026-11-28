
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    user_name VARCHAR(100) UNIQUE NOT NULL,
    mail_id VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(300) NOT NULL
);