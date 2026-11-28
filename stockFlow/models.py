from stockFlow.__init__ import db

class Customer(db.Model):
    __tablename__ = "customers"

    id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(100), nullable=False)
    user_name = db.Column(db.String(100), unique=True, nullable=False)
    mail_id = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(300), nullable=False)


class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(db.Integer, primary_key=True)
    product_name = db.Column(db.String(100), nullable=False)
    category_name = db.Column(db.String(100))

    available_stock = db.Column(db.Integer, default=0)
    selling_price = db.Column(db.Numeric(10, 2), nullable=False)

    sku = db.Column(db.String(100), unique=True, nullable=False)
    low_stock_threshold = db.Column(db.Integer, nullable=False)
    low_stock = db.Column(db.Boolean, default=False)
    in_stock = db.Column(db.Boolean, default=False)
    out_of_stock = db.Column(db.Boolean, default=False)
    status = db.Column(db.Boolean, default=True)
    reason = db.Column(db.String(100))
    description = db.Column(db.String(300))

class OrderStatus(db.Model):
    __tablename__ = "order_status"

    id = db.Column(db.Integer, primary_key=True)

    order_id = db.Column(db.String(100), unique=True, nullable=True)

    pending_status = db.Column(db.Boolean, default=False)
    pending_place = db.Column(db.String(100))
    pending_date_time = db.Column(db.DateTime)

    processing_status = db.Column(db.Boolean, default=False)
    processing_place = db.Column(db.String(100))
    processing_date_time = db.Column(db.DateTime)

    fulfilled_status = db.Column(db.Boolean, default=False)
    fulfilled_place = db.Column(db.String(100))
    fulfilled_date_time = db.Column(db.DateTime)

    cancelled_status = db.Column(db.Boolean, default=False)
    cancelled_place = db.Column(db.String(100))
    cancelled_date_time = db.Column(db.DateTime)


class Orders(db.Model):
    __tablename__ = "orders"
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(
                        db.String(100), 
                        db.ForeignKey("order_summary.order_id", name="fk_order_summary"), 
                        nullable=False
                    )
    # ordered_date = db.Column(db.String(100), nullable=False)
    # subtotal = db.Column(db.Numeric(10, 2))
    # discount = db.Column(db.Numeric(10, 2))
    # shipping = db.Column(db.Numeric(10, 2))

    product_name = db.Column(db.String(100))
    # unit_price = db.Column(db.Numeric(10, 2))
    # total_amount = db.Column(db.Numeric(10, 2))
    qty = db.Column(db.Integer, nullable=False)
    # created_at = db.Column(db.DateTime, server_default=db.func.now(), nullable=False)


class OrderSummary(db.Model):
    __tablename__="order_summary"

    # id = db.Column(
    #             db.String(100), 
    #             db.ForeignKey("orders.order_id", name="fk_order_summary"), 
    #             primary_key=True
    #         )
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.String(100), unique=True, nullable=False)
    ordered_date = db.Column(db.DateTime, nullable=False)
    subtotal = db.Column(db.Numeric(10, 2))
    discount = db.Column(db.Numeric(10, 2))
    shipping = db.Column(db.Numeric(10, 2))
    total_amount = db.Column(db.Numeric(10, 2))
    qty = db.Column(db.Integer, nullable=False)