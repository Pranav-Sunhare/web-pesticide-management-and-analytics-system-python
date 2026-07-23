from flask import Blueprint, request, jsonify, g
from models import Product, InventoryTransaction, AuditLog
from database import db
from datetime import datetime, timedelta
from utils.decorators import login_required

inventory_bp = Blueprint('inventory', __name__)

@inventory_bp.route('/transaction', methods=['POST'])
@login_required
def stock_transaction():
    data = request.get_json() or {}
    product_id = data.get('product_id')
    transaction_type = data.get('type')  # 'stock_in' or 'stock_out'
    quantity = data.get('quantity', 0)
    reason = data.get('reason', '')
    
    if not product_id or not transaction_type or quantity <= 0:
        return jsonify({'message': 'Product ID, transaction type (stock_in/stock_out), and positive quantity are required.'}), 400
        
    if transaction_type not in ['stock_in', 'stock_out']:
        return jsonify({'message': 'Invalid transaction type. Must be stock_in or stock_out.'}), 400
        
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'message': 'Product not found.'}), 404
        
    user_id = g.user.id
    
    # Update inventory quantities
    if transaction_type == 'stock_in':
        product.quantity += quantity
    else:  # stock_out
        if product.quantity < quantity:
            return jsonify({'message': f'Insufficient stock. Available: {product.quantity}, Requested: {quantity}'}), 400
        product.quantity -= quantity
        
    # Record transaction
    transaction = InventoryTransaction(
        product_id=product_id,
        type=transaction_type,
        quantity=quantity,
        reason=reason,
        user_id=int(user_id)
    )
    
    db.session.add(transaction)
    db.session.commit()
    
    # Audit log
    action_log = "STOCK_IN" if transaction_type == "stock_in" else "STOCK_OUT"
    log = AuditLog(user_id=int(user_id), action=action_log, 
                   details=f"Stock {transaction_type.replace('_',' ')} of {quantity} units of product '{product.name}' (Code: {product.code}). Reason: {reason}")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': f'Inventory updated successfully. New quantity: {product.quantity}',
        'transaction': transaction.to_dict(),
        'product': product.to_dict()
    }), 200


@inventory_bp.route('/transactions', methods=['GET'])
@login_required
def get_transactions():
    search = request.args.get('search', '')
    tx_type = request.args.get('type', '')
    
    query = InventoryTransaction.query.join(Product)
    
    if search:
        query = query.filter(
            (Product.name.like(f'%{search}%')) | 
            (Product.code.like(f'%{search}%')) |
            (InventoryTransaction.reason.like(f'%{search}%'))
        )
        
    if tx_type:
        query = query.filter(InventoryTransaction.type == tx_type)
        
    # Sort by date descending
    transactions = query.order_by(InventoryTransaction.date.desc()).all()
    
    return jsonify([tx.to_dict() for tx in transactions]), 200


@inventory_bp.route('/alerts', methods=['GET'])
@login_required
def get_inventory_alerts():
    # Fetch low stock (< 10 units)
    low_stock_products = Product.query.filter(Product.quantity < 10).order_by(Product.quantity).all()
    
    # Fetch expired products
    today = datetime.utcnow().date()
    expired_products = Product.query.filter(Product.expiry_date < today).order_by(Product.expiry_date).all()
    
    # Fetch upcoming expiry products (expiring within 90 days)
    ninety_days_out = today + timedelta(days=90)
    upcoming_expiry_products = Product.query.filter(
        Product.expiry_date >= today,
        Product.expiry_date <= ninety_days_out
    ).order_by(Product.expiry_date).all()
    
    return jsonify({
        'low_stock': [p.to_dict() for p in low_stock_products],
        'expired': [p.to_dict() for p in expired_products],
        'upcoming_expiry': [p.to_dict() for p in upcoming_expiry_products],
        'low_stock_count': len(low_stock_products),
        'expired_count': len(expired_products),
        'upcoming_expiry_count': len(upcoming_expiry_products)
    }), 200
