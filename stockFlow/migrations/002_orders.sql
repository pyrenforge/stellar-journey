CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(100) UNIQUE NOT NULL,

    ordered_date TIMESTAMP,

    subtotal NUMERIC(10, 2),
    discount NUMERIC(10, 2),
    shipping NUMERIC(10, 2),

    product_name VARCHAR(100),
    unit_price NUMERIC(10, 2),
    total_amount NUMERIC(10, 2),
    qty INTEGER
);

-- SELECT id, ordered_date
-- FROM orders
-- WHERE ordered_date IS NULL;

-- UPDATE orders
-- SET ordered_date = CURRENT_TIMESTAMP
-- WHERE ordered_date IS NULL;