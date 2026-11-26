CREATE TABLE IF NOT EXISTS order_status (
    id SERIAL PRIMARY KEY,

    order_id VARCHAR(100) NOT NULL,

    pending_status BOOLEAN,
    pending_place VARCHAR(100),
    pending_date_time TIMESTAMP,

    processing_status BOOLEAN,
    processing_place VARCHAR(100),
    processing_date_time TIMESTAMP,

    fulfilled_status BOOLEAN,
    fulfilled_place VARCHAR(100),
    fulfilled_date_time TIMESTAMP,

    cancelled_status BOOLEAN,
    cancelled_place VARCHAR(100),
    cancelled_date_time TIMESTAMP,

    CONSTRAINT fk_order_status_order
        FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
);