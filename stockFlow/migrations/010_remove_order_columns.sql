CREATE TABLE IF NOT EXISTS order_summary (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(100)  UNIQUE NULL,
    ordered_date TIMESTAMP NOT NULL,
    subtotal NUMERIC(10, 2),
    discount NUMERIC(10, 2),
    shipping NUMERIC(10, 2),
    total_amount NUMERIC(10, 2),
    qty INTEGER
);