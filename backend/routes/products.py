from flask import Blueprint, request, jsonify, g
from models import Product, AuditLog, Category, Supplier
from database import db
from datetime import datetime
from utils.decorators import login_required

products_bp = Blueprint('products', __name__)

@products_bp.route('', methods=['GET'])
@login_required
def get_products():
    # Query parameters
    search = request.args.get('search', '')
    category_id = request.args.get('category_id')
    supplier_id = request.args.get('supplier_id')
    low_stock = request.args.get('low_stock')  # 'true'
    expired = request.args.get('expired')      # 'true'
    upcoming_expiry = request.args.get('upcoming_expiry') # 'true' (expiring within 90 days)
    
    # Pagination parameters
    page = request.args.get('page', 1, type=int)
    limit = request.args.get('limit', 10, type=int)
    
    query = Product.query
    
    if search:
        query = query.filter(
            (Product.name.like(f'%{search}%')) | 
            (Product.code.like(f'%{search}%')) | 
            (Product.brand.like(f'%{search}%'))
        )
        
    if category_id:
        query = query.filter_by(category_id=category_id)
        
    if supplier_id:
        query = query.filter_by(supplier_id=supplier_id)
        
    if low_stock == 'true':
        query = query.filter(Product.quantity < 10)
        
    today = datetime.utcnow().date()
    
    if expired == 'true':
        query = query.filter(Product.expiry_date < today)
        
    if upcoming_expiry == 'true':
        # Low stock and expiry alert threshold: within 90 days and not yet expired
        from datetime import timedelta
        ninety_days_from_now = today + timedelta(days=90)
        query = query.filter(Product.expiry_date >= today, Product.expiry_date <= ninety_days_from_now)
        
    # Order by name
    query = query.order_by(Product.name)
    
    # Paginate
    pagination = query.paginate(page=page, per_page=limit, error_out=False)
    
    return jsonify({
        'products': [prod.to_dict() for prod in pagination.items],
        'total': pagination.total,
        'page': pagination.page,
        'pages': pagination.pages,
        'limit': limit
    }), 200


@products_bp.route('/<int:id>', methods=['GET'])
@login_required
def get_product(id):
    product = Product.query.get(id)
    if not product:
        return jsonify({'message': 'Product not found.'}), 404
    return jsonify(product.to_dict()), 200


@products_bp.route('', methods=['POST'])
@login_required
def create_product():
    # Permission check for Employee
    if g.user.role == 'Employee' and not g.user.can_manage_products:
        return jsonify({'message': 'You do not have permission to manage products.'}), 403

    data = request.get_json() or {}
    name = data.get('name')
    code = data.get('code')
    category_id = data.get('category_id')
    supplier_id = data.get('supplier_id')
    brand = data.get('brand', '')
    quantity = data.get('quantity', 0)
    unit_price = data.get('unit_price', 0.0)
    purchase_price = data.get('purchase_price', 0.0)
    selling_price = data.get('selling_price', 0.0)
    mfg_date_str = data.get('manufacturing_date')
    exp_date_str = data.get('expiry_date')
    description = data.get('description', '')
    
    if not name or not code or not category_id or not supplier_id:
        return jsonify({'message': 'Product name, code, category, and supplier are required.'}), 400
        
    if Product.query.filter_by(code=code).first():
        return jsonify({'message': f'Product code "{code}" already exists.'}), 400
        
    # Verify category and supplier exist
    if not Category.query.get(category_id):
        return jsonify({'message': 'Invalid category ID.'}), 400
    if not Supplier.query.get(supplier_id):
        return jsonify({'message': 'Invalid supplier ID.'}), 400
        
    # Date conversions
    mfg_date = None
    exp_date = None
    try:
        if mfg_date_str:
            mfg_date = datetime.strptime(mfg_date_str, '%Y-%m-%d').date()
        if exp_date_str:
            exp_date = datetime.strptime(exp_date_str, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'message': 'Invalid date format. Expected YYYY-MM-DD.'}), 400
        
    product = Product(
        name=name, code=code, category_id=category_id, supplier_id=supplier_id,
        brand=brand, quantity=quantity, unit_price=unit_price,
        purchase_price=purchase_price, selling_price=selling_price,
        manufacturing_date=mfg_date, expiry_date=exp_date, description=description
    )
    
    db.session.add(product)
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=g.user.id, action="CREATE_PRODUCT", details=f"Created product: {name} (Code: {code})")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Product created successfully.',
        'product': product.to_dict()
    }), 201


@products_bp.route('/<int:id>', methods=['PUT'])
@login_required
def update_product(id):
    # Permission check for Employee
    if g.user.role == 'Employee' and not g.user.can_manage_products:
        return jsonify({'message': 'You do not have permission to manage products.'}), 403

    product = Product.query.get(id)
    if not product:
        return jsonify({'message': 'Product not found.'}), 404
        
    data = request.get_json() or {}
    
    code = data.get('code')
    if code and code != product.code:
        if Product.query.filter_by(code=code).first():
            return jsonify({'message': f'Product code "{code}" already exists.'}), 400
        product.code = code
        
    # Direct field updates
    if 'name' in data: product.name = data['name']
    if 'category_id' in data: 
        if not Category.query.get(data['category_id']):
            return jsonify({'message': 'Invalid category ID.'}), 400
        product.category_id = data['category_id']
    if 'supplier_id' in data:
        if not Supplier.query.get(data['supplier_id']):
            return jsonify({'message': 'Invalid supplier ID.'}), 400
        product.supplier_id = data['supplier_id']
        
    if 'brand' in data: product.brand = data['brand']
    if 'quantity' in data: product.quantity = data['quantity']
    if 'unit_price' in data: product.unit_price = data['unit_price']
    if 'purchase_price' in data: product.purchase_price = data['purchase_price']
    if 'selling_price' in data: product.selling_price = data['selling_price']
    if 'description' in data: product.description = data['description']
    
    # Date formats
    try:
        if 'manufacturing_date' in data:
            product.manufacturing_date = datetime.strptime(data['manufacturing_date'], '%Y-%m-%d').date() if data['manufacturing_date'] else None
        if 'expiry_date' in data:
            product.expiry_date = datetime.strptime(data['expiry_date'], '%Y-%m-%d').date() if data['expiry_date'] else None
    except ValueError:
        return jsonify({'message': 'Invalid date format. Expected YYYY-MM-DD.'}), 400
        
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=g.user.id, action="UPDATE_PRODUCT", details=f"Updated product: {product.name} (Code: {product.code})")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Product updated successfully.',
        'product': product.to_dict()
    }), 200


@products_bp.route('/<int:id>', methods=['DELETE'])
@login_required
def delete_product(id):
    # Permission check for Employee
    if g.user.role == 'Employee' and not g.user.can_manage_products:
        return jsonify({'message': 'You do not have permission to manage products.'}), 403

    product = Product.query.get(id)
    if not product:
        return jsonify({'message': 'Product not found.'}), 404
        
    name = product.name
    code = product.code
    
    try:
        db.session.delete(product)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to delete product due to database error: {str(e)}'}), 500
        
    # Audit log
    log = AuditLog(user_id=g.user.id, action="DELETE_PRODUCT", details=f"Deleted product: {name} (Code: {code})")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({'message': f'Product "{name}" (Code: {code}) deleted successfully.'}), 200


# --- Excel & CSV Bulk Import Endpoints ---

import io
import csv
import re

def map_headers(headers):
    mapping = {}
    for h in headers:
        if not h:
            continue
        hl = str(h).strip().lower()
        if 'name' in hl or 'product' in hl or 'title' in hl:
            mapping['name'] = h
        elif 'price' in hl or 'rate' in hl or 'mrp' in hl or 'selling' in hl or 'cost' in hl:
            mapping['price'] = h
        elif 'expiry' in hl or 'exp' in hl:
            mapping['expiry_date'] = h
        elif 'supplier' in hl or 'vendor' in hl or 'manufacturer' in hl or 'mfg' in hl:
            mapping['supplier_name'] = h
        elif 'category' in hl or 'type' in hl or 'group' in hl:
            mapping['category_name'] = h
        elif 'qty' in hl or 'quantity' in hl or 'stock' in hl or 'count' in hl:
            mapping['quantity'] = h
        elif 'code' in hl or 'sku' in hl:
            mapping['code'] = h
        elif 'brand' in hl:
            mapping['brand'] = h
    return mapping

def clean_date_string(date_str):
    if not date_str:
        return ''
    date_str = str(date_str).strip().split(' ')[0]
    if re.match(r'^\d{4}-\d{2}-\d{2}$', date_str):
        return date_str
    match = re.match(r'^(\d{2})[\-/](\d{2})[\-/](\d{4})$', date_str)
    if match:
        return f"{match.group(3)}-{match.group(2)}-{match.group(1)}"
    match_my = re.match(r'^(\d{2})[\-/](\d{4})$', date_str)
    if match_my:
        return f"{match_my.group(2)}-{match_my.group(1)}-01"
    return date_str

def parse_row_data(row, headers, mapping):
    prod_data = {
        'name': '',
        'code': '',
        'brand': 'Generic',
        'price': 0.0,
        'expiry_date': '',
        'supplier_name': 'Unknown Supplier',
        'category_name': 'General',
        'quantity': 0
    }
    for field, header_name in mapping.items():
        try:
            val_idx = headers.index(header_name)
            if val_idx < len(row):
                val = row[val_idx]
                if val is not None:
                    val_str = str(val).strip()
                    if field == 'price':
                        val_str = val_str.replace('₹', '').replace('Rs', '').replace(',', '').strip()
                        prod_data[field] = float(val_str) if val_str else 0.0
                    elif field == 'quantity':
                        prod_data[field] = int(float(val_str)) if val_str else 0
                    elif field == 'expiry_date':
                        prod_data[field] = clean_date_string(val_str)
                    else:
                        prod_data[field] = val_str
        except Exception:
            pass
    return prod_data

@products_bp.route('/parse-excel', methods=['POST'])
@login_required
def parse_excel():
    if 'file' not in request.files:
        return jsonify({'message': 'No file uploaded.'}), 400
        
    file = request.files['file']
    filename = file.filename
    
    if not filename.endswith(('.csv', '.xlsx')):
        return jsonify({'message': 'Invalid file format. Please upload a .csv or .xlsx file.'}), 400
        
    parsed_products = []
    mapping = {}
    
    try:
        if filename.endswith('.csv'):
            stream = io.StringIO(file.stream.read().decode("utf-8", errors="ignore"), newline=None)
            csv_reader = csv.reader(stream)
            rows = list(csv_reader)
            
            if not rows:
                return jsonify({'message': 'The CSV file is empty.'}), 400
                
            headers = [h for h in rows[0]]
            mapping = map_headers(headers)
            
            for row_idx in range(1, len(rows)):
                row = rows[row_idx]
                if not row or all(val.strip() == '' for val in row):
                    continue
                prod_data = parse_row_data(row, headers, mapping)
                parsed_products.append(prod_data)
                
        else: # .xlsx
            try:
                import openpyxl
            except ImportError:
                return jsonify({
                    'message': 'To parse .xlsx files directly, the openpyxl library is required. Please install it on the backend, or upload a .csv file instead.'
                }), 400
                
            wb = openpyxl.load_workbook(file, data_only=True)
            sheet = wb.active
            rows = list(sheet.values)
            
            if not rows:
                return jsonify({'message': 'The Excel sheet is empty.'}), 400
                
            headers = [str(h) if h is not None else '' for h in rows[0]]
            mapping = map_headers(headers)
            
            for row_idx in range(1, len(rows)):
                row = rows[row_idx]
                if not row or all(val is None or str(val).strip() == '' for val in row):
                    continue
                prod_data = parse_row_data(list(row), headers, mapping)
                parsed_products.append(prod_data)
                
    except Exception as e:
        return jsonify({'message': f'Failed to parse file: {str(e)}'}), 500
        
    return jsonify({
        'products': parsed_products,
        'headers_mapped': list(mapping.keys())
    }), 200


@products_bp.route('/bulk-import', methods=['POST'])
@login_required
def bulk_import():
    # Permission check for Employee
    if g.user.role == 'Employee' and not g.user.can_manage_products:
        return jsonify({'message': 'You do not have permission to manage products.'}), 403
        
    data = request.get_json() or {}
    products_list = data.get('products', [])
    
    if not products_list:
        return jsonify({'message': 'No products provided for import.'}), 400
        
    imported_count = 0
    errors = []
    
    for idx, p in enumerate(products_list):
        name = p.get('name')
        if not name:
            errors.append(f"Row {idx + 1}: Missing product name.")
            continue
            
        # 1. Resolve Category (Find or Create)
        category_name = p.get('category_name', 'General').strip()
        if not category_name:
            category_name = 'General'
        category = Category.query.filter_by(name=category_name).first()
        if not category:
            category = Category(name=category_name, description="Created during bulk import.")
            db.session.add(category)
            db.session.commit()
            
        # 2. Resolve Supplier (Find or Create)
        supplier_name = p.get('supplier_name', 'Unknown Supplier').strip()
        if not supplier_name:
            supplier_name = 'Unknown Supplier'
        supplier = Supplier.query.filter_by(name=supplier_name).first()
        if not supplier:
            supplier = Supplier(name=supplier_name, contact_name="Auto Created", phone="0000000000", email="auto@supplier.com")
            db.session.add(supplier)
            db.session.commit()
            
        # 3. Generate code if not provided
        code = p.get('code')
        if not code:
            import random
            code = f"PRD{random.randint(100000, 999999)}"
            
        existing_prd = Product.query.filter_by(code=code).first()
        if existing_prd:
            import random
            code = f"PRD{random.randint(100000, 999999)}"
            
        brand = p.get('brand', 'Generic')
        price = float(p.get('price', 0.0))
        quantity = int(p.get('quantity', 0))
        
        # Expiry date parsing
        expiry_date = None
        exp_str = p.get('expiry_date')
        if exp_str:
            try:
                expiry_date = datetime.strptime(exp_str, '%Y-%m-%d').date()
            except ValueError:
                pass
                
        new_prd = Product(
            name=name,
            code=code,
            brand=brand,
            price=price,
            quantity=quantity,
            category_id=category.id,
            supplier_id=supplier.id,
            expiry_date=expiry_date
        )
        
        db.session.add(new_prd)
        imported_count += 1
        
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to save import items: {str(e)}'}), 500
        
    # Audit Log
    log = AuditLog(
        user_id=g.user.id,
        action="BULK_IMPORT_PRODUCTS",
        details=f"Bulk imported {imported_count} products from Excel/CSV file."
    )
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': f'Successfully imported {imported_count} products.',
        'errors': errors
    }), 200
