from flask import Blueprint, send_file, jsonify, request, g
from models import Product, Category, Supplier, Invoice, InvoiceItem, InventoryTransaction, AuditLog
from database import db
from utils.decorators import login_required, admin_required
from utils.pdf_generator import generate_pdf_report
import io
import csv
import os
import shutil
from datetime import datetime

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/pdf/<string:report_type>', methods=['GET'])
@login_required
def download_pdf_report(report_type):
    today = datetime.utcnow().date()
    
    if report_type == 'products':
        products = Product.query.order_by(Product.name).all()
        headers = ['Code', 'Product Name', 'Brand', 'Category', 'Quantity', 'Selling Price', 'Expiry Date']
        rows = [
            [
                p.code, p.name, p.brand, 
                p.category.name if p.category else '', 
                str(p.quantity), f"₹{p.selling_price:.2f}",
                p.expiry_date.strftime('%Y-%m-%d') if p.expiry_date else 'N/A'
            ]
            for p in products
        ]
        pdf_buffer = generate_pdf_report("Product Inventory List", headers, rows, f"Total products: {len(products)}")
        filename = f"products_report_{datetime.now().strftime('%Y%m%d')}.pdf"
        
    elif report_type == 'inventory':
        # Get active products and highlight stock alerts
        products = Product.query.order_by(Product.quantity).all()
        headers = ['Code', 'Product Name', 'Supplier', 'Quantity', 'Min Alert Threshold', 'Status']
        rows = []
        for p in products:
            status = "Low Stock" if p.quantity < 10 else "In Stock"
            if p.quantity == 0: status = "Out of Stock"
            
            rows.append([
                p.code, p.name, p.supplier.name if p.supplier else '', 
                str(p.quantity), '10 Units', status
            ])
        pdf_buffer = generate_pdf_report("Inventory Stock Alerts Report", headers, rows, f"Total monitored products: {len(products)}")
        filename = f"inventory_alerts_{datetime.now().strftime('%Y%m%d')}.pdf"
        
    elif report_type == 'sales':
        # Admin privilege check
        if g.user.role != 'Admin':
            return jsonify({'message': 'Access denied to sensitive financial reports.'}), 403
            
        invoices = Invoice.query.order_by(Invoice.date.desc()).all()
        headers = ['Invoice No', 'Date', 'Customer', 'Subtotal', 'Tax', 'Discount', 'Total Paid']
        rows = [
            [
                inv.invoice_number, inv.date.strftime('%Y-%m-%d %H:%M'), 
                inv.customer_name, f"₹{inv.subtotal:.2f}", f"₹{inv.tax_amount:.2f}",
                f"₹{inv.discount:.2f}", f"₹{inv.total_amount:.2f}"
            ]
            for inv in invoices
        ]
        grand_total = sum(inv.total_amount for inv in invoices)
        pdf_buffer = generate_pdf_report("Sales Invoices History", headers, rows, f"Total invoices: {len(invoices)} | Total Revenue: ₹{grand_total:.2f}")
        filename = f"sales_history_{datetime.now().strftime('%Y%m%d')}.pdf"
        
    elif report_type == 'suppliers':
        suppliers = Supplier.query.order_by(Supplier.name).all()
        headers = ['Supplier Name', 'Contact Person', 'Phone Number', 'Email Address', 'Address', 'Products Linked']
        rows = [
            [
                s.name, s.contact_name or 'N/A', s.phone or 'N/A',
                s.email or 'N/A', s.address or 'N/A', str(len(s.products))
            ]
            for s in suppliers
        ]
        pdf_buffer = generate_pdf_report("Supplier Registry & Contacts", headers, rows, f"Total active suppliers: {len(suppliers)}")
        filename = f"suppliers_registry_{datetime.now().strftime('%Y%m%d')}.pdf"
        
    elif report_type == 'expiry':
        # Products expired or expiring in 90 days
        from datetime import timedelta
        ninety_days_from_now = today + timedelta(days=90)
        products = Product.query.filter(Product.expiry_date <= ninety_days_from_now).order_by(Product.expiry_date).all()
        
        headers = ['Code', 'Product Name', 'Category', 'Expiry Date', 'Status']
        rows = []
        for p in products:
            status = "Expired" if p.expiry_date < today else "Expiring Soon"
            rows.append([
                p.code, p.name, p.category.name if p.category else '',
                p.expiry_date.strftime('%Y-%m-%d') if p.expiry_date else 'N/A',
                status
            ])
            
        pdf_buffer = generate_pdf_report("Product Expiry Warning Report", headers, rows, f"Critical items listed: {len(products)}")
        filename = f"expiry_report_{datetime.now().strftime('%Y%m%d')}.pdf"
        
    elif report_type == 'revenue':
        # Admin privilege check
        if g.user.role != 'Admin':
            return jsonify({'message': 'Access denied to sensitive financial reports.'}), 403
            
        categories = Category.query.all()
        headers = ['Category Name', 'Items In Stock', 'Total Quantity Sold', 'Revenue Generated']
        rows = []
        grand_total = 0.0
        
        for cat in categories:
            # calc sales
            sales_info = db.session.query(
                func.sum(InvoiceItem.quantity),
                func.sum(InvoiceItem.total_price)
            ).join(Product, Product.id == InvoiceItem.product_id)\
             .filter(Product.category_id == cat.id).first()
              
            qty_sold = int(sales_info[0] or 0)
            revenue = float(sales_info[1] or 0.0)
            grand_total += revenue
            
            rows.append([
                cat.name, str(len(cat.products)), str(qty_sold), f"₹{revenue:.2f}"
            ])
            
        pdf_buffer = generate_pdf_report("Category Sales & Revenue Distribution", headers, rows, f"Grand Total Category Sales Revenue: ₹{grand_total:.2f}")
        filename = f"revenue_report_{datetime.now().strftime('%Y%m%d')}.pdf"
        
    else:
        return jsonify({'message': 'Invalid report type.'}), 400
        
    return send_file(
        pdf_buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=filename
    )


@reports_bp.route('/export/<string:export_type>', methods=['GET'])
@login_required
def export_csv_data(export_type):
    output = io.StringIO()
    writer = csv.writer(output)
    
    if export_type == 'products':
        category_id = request.args.get('category_id')
        if category_id:
            products = Product.query.filter_by(category_id=category_id).all()
            category = Category.query.get(category_id)
            cat_name = category.name.lower().replace(' ', '_') if category else 'category'
            filename = f"products_{cat_name}_export.csv"
        else:
            products = Product.query.all()
            filename = "products_export.csv"
            
        writer.writerow(['ID', 'Code', 'Name', 'Brand', 'Category', 'Supplier', 'Quantity', 'Purchase Price', 'Selling Price', 'Mfg Date', 'Expiry Date'])
        for p in products:
            writer.writerow([
                p.id, p.code, p.name, p.brand or '',
                p.category.name if p.category else '',
                p.supplier.name if p.supplier else '',
                p.quantity, p.purchase_price, p.selling_price,
                p.manufacturing_date.strftime('%Y-%m-%d') if p.manufacturing_date else '',
                p.expiry_date.strftime('%Y-%m-%d') if p.expiry_date else ''
            ])
        
    elif export_type == 'sales':
        # Admin privilege check
        if g.user.role != 'Admin':
            return jsonify({'message': 'Access denied to sensitive sales data.'}), 403
            
        invoices = Invoice.query.all()
        writer.writerow(['Invoice Number', 'Customer Name', 'Phone', 'Date', 'Subtotal', 'Tax Amount', 'Discount', 'Total Amount', 'Payment Mode', 'Handler'])
        for inv in invoices:
            writer.writerow([
                inv.invoice_number, inv.customer_name, inv.customer_phone or '',
                inv.date.strftime('%Y-%m-%d %H:%M:%S'), inv.subtotal, inv.tax_amount,
                inv.discount, inv.total_amount, inv.payment_mode,
                inv.user.username if inv.user else 'System'
            ])
        filename = "sales_export.csv"
        
    elif export_type == 'inventory':
        txs = InventoryTransaction.query.all()
        writer.writerow(['Transaction ID', 'Product Code', 'Product Name', 'Type', 'Quantity', 'Reason', 'Timestamp', 'Operator'])
        for tx in txs:
            writer.writerow([
                tx.id, tx.product.code if tx.product else '',
                tx.product.name if tx.product else '',
                tx.type, tx.quantity, tx.reason or '',
                tx.date.strftime('%Y-%m-%d %H:%M:%S'),
                tx.user.username if tx.user else 'System'
            ])
        filename = "inventory_transactions_export.csv"
        
    else:
        return jsonify({'message': 'Invalid export type.'}), 400
        
    # Prepare Flask response with correct headers
    mem_file = io.BytesIO()
    mem_file.write(output.getvalue().encode('utf-8'))
    mem_file.seek(0)
    output.close()
    
    return send_file(
        mem_file,
        mimetype='text/csv',
        as_attachment=True,
        download_name=filename
    )


# --- Database Backup & Restore Systems (Admin Only) ---

@reports_bp.route('/backup', methods=['POST'])
@admin_required()
def backup_database():
    from flask import current_app
    
    # Paths config
    base_dir = current_app.config['BASE_DIR']
    db_path = os.path.join(base_dir, 'instance', 'pesticides.db')
    
    if not os.path.exists(db_path):
        return jsonify({'message': 'Database file not found.'}), 404
        
    backup_dir = current_app.config['BACKUP_DIR']
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    backup_filename = f"pesticides_backup_{timestamp}.db"
    backup_path = os.path.join(backup_dir, backup_filename)
    
    try:
        shutil.copy2(db_path, backup_path)
        
        # Log action
        user_id = g.user.id
        log = AuditLog(user_id=int(user_id), action="DB_BACKUP", details=f"Database backup created: {backup_filename}")
        db.session.add(log)
        db.session.commit()
        
        return jsonify({
            'message': 'Database backup created successfully.',
            'filename': backup_filename
        }), 200
    except Exception as e:
        return jsonify({'message': f'Failed to create database backup: {str(e)}'}), 500


@reports_bp.route('/backups', methods=['GET'])
@admin_required()
def list_backups():
    from flask import current_app
    backup_dir = current_app.config['BACKUP_DIR']
    
    if not os.path.exists(backup_dir):
        return jsonify([]), 200
        
    backups = []
    for f in os.listdir(backup_dir):
        if f.endswith('.db'):
            path = os.path.join(backup_dir, f)
            stats = os.stat(path)
            backups.append({
                'filename': f,
                'size_bytes': stats.st_size,
                'created_at': datetime.fromtimestamp(stats.st_mtime).isoformat()
            })
            
    # Sort by created_at descending
    backups.sort(key=lambda x: x['created_at'], reverse=True)
    return jsonify(backups), 200


@reports_bp.route('/restore', methods=['POST'])
@admin_required()
def restore_database():
    from flask import current_app
    data = request.get_json() or {}
    filename = data.get('filename')
    
    if not filename:
        return jsonify({'message': 'Backup filename is required.'}), 400
        
    base_dir = current_app.config['BASE_DIR']
    db_path = os.path.join(base_dir, 'instance', 'pesticides.db')
    backup_path = os.path.join(current_app.config['BACKUP_DIR'], filename)
    
    if not os.path.exists(backup_path):
        return jsonify({'message': 'Backup file not found.'}), 404
        
    try:
        # Close connection to SQLite properly
        db.session.remove()
        db.engine.dispose()
        
        # Copy backup file over active database
        shutil.copy2(backup_path, db_path)
        
        # Re-log after restore is done
        user_id = g.user.id
        log = AuditLog(user_id=int(user_id), action="DB_RESTORE", details=f"Database restored from backup: {filename}")
        db.session.add(log)
        db.session.commit()
        
        return jsonify({'message': 'Database restored successfully from backup.'}), 200
    except Exception as e:
        return jsonify({'message': f'Failed to restore database: {str(e)}'}), 500


@reports_bp.route('/clear-db', methods=['POST'])
@admin_required()
def clear_database_api():
    import os
    from flask import current_app
    try:
        current_user_id = g.user.id
        
        # Save reset timestamp to file
        base_dir = current_app.config['BASE_DIR']
        reset_file = os.path.join(base_dir, 'instance', 'dashboard_reset.txt')
        with open(reset_file, 'w') as f:
            f.write(datetime.utcnow().isoformat())
        
        # Add new log entry
        reset_log = AuditLog(user_id=current_user_id, action="SYSTEM_RESET", details="Reset dashboard statistics and revenue view.")
        db.session.add(reset_log)
        db.session.commit()
        
        return jsonify({'message': 'Dashboard sales history reset successfully. Your product catalog, invoices sales reports, and suppliers are preserved.'}), 200
        
    except Exception as e:
        return jsonify({'message': f'Failed to reset dashboard: {str(e)}'}), 500


@reports_bp.route('/logs', methods=['GET'])
@admin_required()
def get_audit_logs():
    logs = AuditLog.query.order_by(AuditLog.timestamp.desc()).limit(100).all()
    return jsonify([log.to_dict() for log in logs]), 200
