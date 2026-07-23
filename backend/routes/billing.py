from flask import Blueprint, request, jsonify, g
from models import Product, Invoice, InvoiceItem, InventoryTransaction, AuditLog
from database import db
from datetime import datetime
from utils.decorators import login_required

billing_bp = Blueprint('billing', __name__)

@billing_bp.route('/create', methods=['POST'])
@login_required
def create_invoice():
    data = request.get_json() or {}
    customer_name = data.get('customer_name')
    customer_phone = data.get('customer_phone', '')
    payment_mode = data.get('payment_mode', 'cash')  # 'cash', 'card', 'upi', 'credit'
    discount = data.get('discount', 0.0)
    tax_rate = data.get('tax_rate', 18.0)  # Default 18% GST
    items = data.get('items', [])          # list of {'product_id': X, 'quantity': Y}
    
    if not customer_name:
        return jsonify({'message': 'Customer name is required.'}), 400
        
    if not items or len(items) == 0:
        return jsonify({'message': 'At least one product item is required.'}), 400
        
    user_id = g.user.id
    
    # 1. Generate unique invoice number: INV-YYYYMMDD-HHMMSS
    timestamp = datetime.utcnow().strftime('%Y%m%d-%H%M%S')
    invoice_number = f"INV-{timestamp}"
    
    subtotal = 0.0
    invoice_items_to_save = []
    products_to_update = []
    transactions_to_save = []
    
    # 2. Process items and calculate totals
    for item in items:
        prod_id = item.get('product_id')
        qty = item.get('quantity', 0)
        
        if not prod_id or qty <= 0:
            return jsonify({'message': 'Invalid product ID or quantity in item list.'}), 400
            
        product = Product.query.get(prod_id)
        if not product:
            return jsonify({'message': f'Product ID {prod_id} not found.'}), 404
            
        # Verify stock
        if product.quantity < qty:
            return jsonify({'message': f'Insufficient stock for product "{product.name}". Available: {product.quantity}, Requested: {qty}'}), 400
            
        # Pricing calculation
        selling_price = product.selling_price
        total_price = selling_price * qty
        subtotal += total_price
        
        # Prepare InvoiceItem
        inv_item = InvoiceItem(
            product_id=prod_id,
            quantity=qty,
            unit_price=selling_price,
            total_price=total_price
        )
        invoice_items_to_save.append(inv_item)
        
        # Prepare product stock decrement
        product.quantity -= qty
        products_to_update.append(product)
        
        # Record inventory transaction for sales outflow
        tx = InventoryTransaction(
            product_id=prod_id,
            type='stock_out',
            quantity=qty,
            reason=f"Sold via billing: {invoice_number}",
            user_id=int(user_id)
        )
        transactions_to_save.append(tx)
        
    # 3. Calculate taxes and grand total
    # Tax calculated on subtotal AFTER discount
    taxable_amount = max(0.0, subtotal - discount)
    tax_amount = round(taxable_amount * (tax_rate / 100.0), 2)
    total_amount = round(taxable_amount + tax_amount, 2)
    
    # Create main invoice record
    invoice = Invoice(
        invoice_number=invoice_number,
        customer_name=customer_name,
        customer_phone=customer_phone,
        subtotal=round(subtotal, 2),
        tax_rate=tax_rate,
        tax_amount=tax_amount,
        discount=round(discount, 2),
        total_amount=total_amount,
        payment_mode=payment_mode,
        user_id=int(user_id)
    )
    
    # Commit transaction to db safely
    try:
        db.session.add(invoice)
        db.session.flush() # Populate invoice.id for child items
        
        # Link items and add
        for inv_item in invoice_items_to_save:
            inv_item.invoice_id = invoice.id
            db.session.add(inv_item)
            
        # Add inventory transaction logs
        for tx in transactions_to_save:
            db.session.add(tx)
            
        db.session.commit()
        
        # Audit Log
        log = AuditLog(user_id=int(user_id), action="CREATE_INVOICE", 
                       details=f"Generated invoice {invoice_number} for customer {customer_name}. Total: {total_amount}")
        db.session.add(log)
        db.session.commit()
        
        return jsonify({
            'message': 'Invoice created successfully.',
            'invoice': invoice.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to process checkout: {str(e)}'}), 500


@billing_bp.route('/history', methods=['GET'])
@login_required
def get_billing_history():
    search = request.args.get('search', '')
    start_date_str = request.args.get('start_date')
    end_date_str = request.args.get('end_date')
    
    query = Invoice.query
    
    if search:
        query = query.filter(
            (Invoice.customer_name.like(f'%{search}%')) | 
            (Invoice.invoice_number.like(f'%{search}%')) |
            (Invoice.customer_phone.like(f'%{search}%'))
        )
        
    # Date filters
    try:
        if start_date_str:
            start_date = datetime.strptime(start_date_str, '%Y-%m-%d')
            query = query.filter(Invoice.date >= start_date)
        if end_date_str:
            end_date = datetime.strptime(end_date_str, '%Y-%m-%d')
            # include entire end day
            end_date = end_date.replace(hour=23, minute=59, second=59)
            query = query.filter(Invoice.date <= end_date)
    except ValueError:
        return jsonify({'message': 'Invalid date format. Expected YYYY-MM-DD.'}), 400
        
    invoices = query.order_by(Invoice.date.desc()).all()
    return jsonify([inv.to_dict() for inv in invoices]), 200


@billing_bp.route('/invoice/<int:id>', methods=['GET'])
@login_required
def get_invoice_details(id):
    invoice = Invoice.query.get(id)
    if not invoice:
        return jsonify({'message': 'Invoice not found.'}), 404
    return jsonify(invoice.to_dict()), 200
