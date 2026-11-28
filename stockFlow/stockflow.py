import os
from flask import render_template
from flask import Blueprint
from flask import request
from datetime import datetime
from zoneinfo import ZoneInfo
from decimal import Decimal
from .models import Product
from .models import Orders
from .models import OrderStatus
from .models import OrderSummary
from stockFlow.__init__ import db

stockflow_bp = Blueprint(
    "web_flow", __name__, template_folder="templated", static_folder="static"
)
today = datetime.now(ZoneInfo(os.environ['TIMEZONE']))

@stockflow_bp.route("/place_order", methods=['POST'])
def place_order():
    data = request.get_json()
    items = data.get('products')
    shipping = data.get('shipping')
    total = data.get('total')
    subtotal = data.get('subtotal')
    discount = data.get('discount')
    qty=data.get('qty')
    order_summary = OrderSummary(
        ordered_date=today, 
        subtotal=subtotal,
        discount=discount,
        shipping=shipping,
        total_amount=total,
        qty=qty,
        )

    db.session.add(order_summary)

    db.session.flush()

    order_summary.order_id = f"#SF-{order_summary.id}"
    order_id = order_summary.order_id

    status = OrderStatus(
                    order_id=order_id,
                    pending_status=True,
                    pending_place="Chennai",
                    pending_date_time=today
                )
        
    db.session.add(status)

    for item in items :
        product = Product.query.filter_by(id=item['product_id']).first()
        available_stock = product.available_stock - item['qty']
        product.available_stock = available_stock
        product.in_stock = True if available_stock > product.low_stock_threshold else False
        product.out_of_stock = True if available_stock == 0 else False
        product.low_stock = False if available_stock == 0 else True
        

        order = Orders(
                order_id=order_id,
                product_name=product.product_name,
                qty=item['qty']
                )
        
        db.session.add(order)

    db.session.commit()

    return {"message": "Order placed successfully"}, 201


@stockflow_bp.route("/edit_order", methods=['POST']) 
def edit_order():
    data = request.args.get('data')
    product_id = data.get('product_id')
    qty = data.get('qty')
    order_id = data.get('order_id')
    order = Orders.query.filter_by(order_id=order_id).first()
    product = Product.query.filter_by(product_id=product_id).first()
    order.product_name = product.name
    order.qty = qty
    order.subtotal = product.price * qty
    order.discount = order.subtotal * 0.10
    total = order.subtotal - order.discount
    shipping = 0
    order.shipping = shipping 
    order.total_amount = total + shipping
    return {"message":"Order Updated Successfully"}, 200


@stockflow_bp.route("/add_product", methods=['POST'])
def add_product():
    # data = request.args.get('data')
    # print(request)
    data = request.get_json()
    # print("data",data)
    product_name = data.get('product_name').upper()
    category_name = data.get('category_name')
    available_stock = data.get('available_stock')
    low_stock_threshold = data.get('low_stock_threshold')
    selling_price = data.get('selling_price')
    sku = data.get('sku').upper()
    status = data.get('status')
    reason = data.get('reason')
    description = data.get('description')
    duplicate_product = Product.query.filter_by(product_name=product_name, sku=sku).first()
    if duplicate_product:
        return {"message": "Product already exists"}, 400
    product = Product(
        product_name=product_name,
        available_stock=available_stock,
        category_name=category_name,
        low_stock_threshold =low_stock_threshold,
        selling_price=selling_price,
        sku=sku,
        status=status,
        reason=reason,
        description=description
    )
    db.session.add(product)
    db.session.flush()

    product.in_stock = True if available_stock > low_stock_threshold else False
    product.low_stock = True if available_stock <= low_stock_threshold else False
    product.out_of_stock = True if available_stock == 0 else False
    db.session.commit()
    return {"message": "Product added successfully"}, 201


@stockflow_bp.route("/get_product_by_id", methods=['POST'])
def get_product_by_id():
    data = request.get_json()
    product_id = data.get('product_id')
    # inactive na product fronend la katti aaganum 
    product = Product.query.filter_by(id=product_id).all()
    return {"product":product}, 200


@stockflow_bp.route("/edit_product", methods=['POST'])
def edit_product():
    # data = request.args.get('data')
    data = request.get_json()
    product_name = data.get('edit_product_name').upper()
    category_name = data.get('edit_category_name')
    available_stock = data.get('edit_available_stock')
    low_stock_threshold = data.get('edit_low_stock_threshold')
    selling_price = data.get('edit_selling_price')
    sku = data.get('edit_sku').upper()
    status = data.get('edit_status')
    reason = data.get('edit_reason')
    description = data.get('edit_description')
    product = Product.query.filter_by(product_name=product_name, sku=sku).first()
    product.product_name = product_name
    product.category_name = category_name
    product.available_stock += available_stock
    product.low_stock_threshold = low_stock_threshold
    product.selling_price = selling_price
    product.sku = sku
    product.in_stock = True if product.available_stock > low_stock_threshold else False
    product.low_stock = True if product.available_stock <= low_stock_threshold else False
    if product.available_stock == 0:
        product.out_of_stock = True
        product.low_stock = False
    else:
        product.out_of_stock = False
    # product.out_of_stock = True if available_stock == 0 else False
    product.status = status
    product.reason = reason
    product.description = description
    db.session.commit()

    return {"message": "Product updated successfully"}, 200


@stockflow_bp.route("/update_order_status", methods=['POST'])
def update_order_status():
    data = request.get_json()
    status = data.get('status')
    order_id = data.get('order_id')
    if status == 'Processing':
        order = OrderStatus.query.filter_by(order_id=order_id).first()
        order.processing_status = True
        order.processing_date_time = today
        order.processing_place = 'chennai'
    elif status == 'Cancelled':
        order = OrderStatus.query.filter_by(order_id=order_id).first()
        order.cancelled_status = True
        order.cancelled_date_time = today
        order.cancelled_place = 'chennai'
    else :
        order = OrderStatus.query.filter_by(order_id=order_id).first()
        order.fulfilled_status = True
        order.fulfilled_place = today
        order.fulfilled_date_time = 'chennai'
    
    return {'message':'Status updated successfully'}, 200

@stockflow_bp.route("/products")
def product_page():
    render_template('templates/products/index.html')




   

    