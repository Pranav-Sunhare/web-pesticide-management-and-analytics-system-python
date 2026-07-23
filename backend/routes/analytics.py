from flask import Blueprint, jsonify, current_app, g
from models import Product, Category, Supplier, Invoice, InvoiceItem, InventoryTransaction, db
from sqlalchemy import func
from datetime import datetime, timedelta
import os
from utils.decorators import admin_required

analytics_bp = Blueprint('analytics', __name__)

def get_dashboard_reset_date():
    base_dir = current_app.config['BASE_DIR']
    reset_file = os.path.join(base_dir, 'instance', 'dashboard_reset.txt')
    if os.path.exists(reset_file):
        try:
            with open(reset_file, 'r') as f:
                content = f.read().strip()
                if content:
                    return datetime.fromisoformat(content)
        except Exception:
            pass
    return None


@analytics_bp.route('/dashboard', methods=['GET'])
@admin_required()
def get_dashboard_stats():
    total_products = Product.query.count()
    total_categories = Category.query.count()
    total_suppliers = Supplier.query.count()
    
    # Stock levels
    low_stock_count = Product.query.filter(Product.quantity < 10).count()
    
    # Expiry levels
    today = datetime.utcnow().date()
    expired_count = Product.query.filter(Product.expiry_date < today).count()
    
    # Fetch reset date
    reset_date = get_dashboard_reset_date()
    
    # Sales Revenue
    total_revenue_query = db.session.query(func.sum(Invoice.total_amount))
    total_sales_query = Invoice.query
    recent_transactions_query = InventoryTransaction.query
    recent_invoices_query = Invoice.query
    
    if reset_date:
        total_revenue_query = total_revenue_query.filter(Invoice.date >= reset_date)
        total_sales_query = total_sales_query.filter(Invoice.date >= reset_date)
        recent_transactions_query = recent_transactions_query.filter(InventoryTransaction.date >= reset_date)
        recent_invoices_query = recent_invoices_query.filter(Invoice.date >= reset_date)
        
    total_revenue_val = total_revenue_query.first()[0]
    total_revenue = total_revenue_val if total_revenue_val is not None else 0.0
    total_sales_count = total_sales_query.count()
    
    # Recent Transactions (latest 5)
    recent_transactions = recent_transactions_query.order_by(InventoryTransaction.date.desc()).limit(5).all()
    
    # Recent Invoices (latest 5)
    recent_invoices = recent_invoices_query.order_by(Invoice.date.desc()).limit(5).all()
    
    return jsonify({
        'total_products': total_products,
        'total_categories': total_categories,
        'total_suppliers': total_suppliers,
        'low_stock_count': low_stock_count,
        'expired_count': expired_count,
        'total_revenue': round(total_revenue, 2),
        'total_sales_count': total_sales_count,
        'recent_transactions': [tx.to_dict() for tx in recent_transactions],
        'recent_invoices': [inv.to_dict() for inv in recent_invoices]
    }), 200


@analytics_bp.route('/charts', methods=['GET'])
@admin_required()
def get_charts_data():
    today = datetime.utcnow().date()
    reset_date = get_dashboard_reset_date()
    
    # 1. Monthly Sales Chart (Current Year, monthly sales)
    current_year = datetime.utcnow().year
    monthly_sales = []
    
    # We query the database grouped by month
    sales_by_month_query = db.session.query(
        func.strftime('%m', Invoice.date).label('month'),
        func.sum(Invoice.total_amount).label('total')
    ).filter(func.strftime('%Y', Invoice.date) == str(current_year))
    
    if reset_date:
        sales_by_month_query = sales_by_month_query.filter(Invoice.date >= reset_date)
        
    sales_by_month = sales_by_month_query.group_by('month').all()
     
    # Map numbers to names
    month_names = {
        '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr', 
        '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug', 
        '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec'
    }
    
    # Initialize all months with 0
    sales_map = {m: 0.0 for m in month_names.values()}
    for row in sales_by_month:
        month_name = month_names.get(row.month)
        if month_name:
            sales_map[month_name] = round(row.total or 0.0, 2)
            
    monthly_sales_data = [{'month': m, 'revenue': sales_map[m]} for m in month_names.values()]
    
    # 2. Category-wise Sales (Quantity sold per category)
    category_sales_query = db.session.query(
        Category.name,
        func.sum(InvoiceItem.quantity).label('total_qty')
    ).join(Product, Product.category_id == Category.id)\
     .join(InvoiceItem, InvoiceItem.product_id == Product.id)\
     .join(Invoice, Invoice.id == InvoiceItem.invoice_id)
     
    if reset_date:
        category_sales_query = category_sales_query.filter(Invoice.date >= reset_date)
        
    category_sales = category_sales_query.group_by(Category.name).all()
     
    category_sales_data = [
        {'category': row.name, 'quantity': int(row.total_qty or 0)} 
        for row in category_sales
    ]
    
    # 3. Product-wise Sales (Top 5 Best Sellers)
    top_products_query = db.session.query(
        Product.name,
        func.sum(InvoiceItem.quantity).label('total_qty'),
        func.sum(InvoiceItem.total_price).label('total_revenue')
    ).join(InvoiceItem, InvoiceItem.product_id == Product.id)\
     .join(Invoice, Invoice.id == InvoiceItem.invoice_id)
     
    if reset_date:
        top_products_query = top_products_query.filter(Invoice.date >= reset_date)
        
    top_products = top_products_query.group_by(Product.name)\
     .order_by(func.sum(InvoiceItem.quantity).desc())\
     .limit(5).all()
     
    product_sales_data = [
        {
            'product': row.name, 
            'quantity': int(row.total_qty or 0),
            'revenue': round(row.total_revenue or 0.0, 2)
        }
        for row in top_products
    ]
    
    # 4. Inventory Analysis / Stock Status distribution
    out_of_stock = Product.query.filter(Product.quantity == 0).count()
    low_stock = Product.query.filter(Product.quantity > 0, Product.quantity < 10).count()
    healthy_stock = Product.query.filter(Product.quantity >= 10).count()
    
    stock_status_data = [
        {'status': 'Out of Stock', 'count': out_of_stock},
        {'status': 'Low Stock', 'count': low_stock},
        {'status': 'Healthy Stock', 'count': healthy_stock}
    ]
    
    # 5. Expiry Product Analysis
    expired = Product.query.filter(Product.expiry_date < today).count()
    
    thirty_days_out = today + timedelta(days=30)
    expiring_soon = Product.query.filter(
        Product.expiry_date >= today, 
        Product.expiry_date <= thirty_days_out
    ).count()
    
    ninety_days_out = today + timedelta(days=90)
    expiring_mid = Product.query.filter(
        Product.expiry_date > thirty_days_out, 
        Product.expiry_date <= ninety_days_out
    ).count()
    
    expiry_healthy = Product.query.filter(
        (Product.expiry_date > ninety_days_out) | (Product.expiry_date == None)
    ).count()
    
    expiry_analysis_data = [
        {'name': 'Expired', 'count': expired},
        {'name': 'Expiring <30 Days', 'count': expiring_soon},
        {'name': 'Expiring 31-90 Days', 'count': expiring_mid},
        {'name': 'Safe (>90 Days)', 'count': expiry_healthy}
    ]
    
    return jsonify({
        'monthly_sales': monthly_sales_data,
        'category_sales': category_sales_data,
        'product_sales': product_sales_data,
        'stock_status': stock_status_data,
        'expiry_analysis': expiry_analysis_data
    }), 200
