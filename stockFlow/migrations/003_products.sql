CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    category_name VARCHAR(100),

    available_stock INTEGER,
    selling_price NUMERIC(10, 2) NOT NULL,

    sku VARCHAR(100) UNIQUE NOT NULL,

    low_stock BOOLEAN,
    in_stock BOOLEAN,
    out_of_stock BOOLEAN,

    reason VARCHAR(100),
    description VARCHAR(300)
);