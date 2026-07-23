from flask import Blueprint, request, jsonify, g
from models import Supplier, AuditLog
from database import db
from utils.decorators import login_required

suppliers_bp = Blueprint('suppliers', __name__)

@suppliers_bp.route('', methods=['GET'])
@login_required
def get_suppliers():
    suppliers = Supplier.query.order_by(Supplier.name).all()
    return jsonify([sup.to_dict() for sup in suppliers]), 200


@suppliers_bp.route('/<int:id>', methods=['GET'])
@login_required
def get_supplier(id):
    supplier = Supplier.query.get(id)
    if not supplier:
        return jsonify({'message': 'Supplier not found.'}), 404
    return jsonify(supplier.to_dict()), 200


@suppliers_bp.route('', methods=['POST'])
@login_required
def create_supplier():
    data = request.get_json() or {}
    name = data.get('name')
    contact_name = data.get('contact_name', '')
    phone = data.get('phone', '')
    email = data.get('email', '')
    address = data.get('address', '')
    
    if not name:
        return jsonify({'message': 'Supplier name is required.'}), 400
        
    supplier = Supplier(name=name, contact_name=contact_name, phone=phone, email=email, address=address)
    db.session.add(supplier)
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=g.user.id, action="CREATE_SUPPLIER", details=f"Created supplier: {name}")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Supplier created successfully.',
        'supplier': supplier.to_dict()
    }), 201


@suppliers_bp.route('/<int:id>', methods=['PUT'])
@login_required
def update_supplier(id):
    supplier = Supplier.query.get(id)
    if not supplier:
        return jsonify({'message': 'Supplier not found.'}), 404
        
    data = request.get_json() or {}
    name = data.get('name')
    contact_name = data.get('contact_name')
    phone = data.get('phone')
    email = data.get('email')
    address = data.get('address')
    
    if name:
        supplier.name = name
    if contact_name is not None:
        supplier.contact_name = contact_name
    if phone is not None:
        supplier.phone = phone
    if email is not None:
        supplier.email = email
    if address is not None:
        supplier.address = address
        
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=g.user.id, action="UPDATE_SUPPLIER", details=f"Updated supplier: {supplier.name}")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Supplier updated successfully.',
        'supplier': supplier.to_dict()
    }), 200


@suppliers_bp.route('/<int:id>', methods=['DELETE'])
@login_required
def delete_supplier(id):
    supplier = Supplier.query.get(id)
    if not supplier:
        return jsonify({'message': 'Supplier not found.'}), 404
        
    name = supplier.name
    
    # Check if supplier is associated with products
    if len(supplier.products) > 0:
        return jsonify({'message': f'Cannot delete supplier "{name}" as they are associated with existing products.'}), 400
        
    db.session.delete(supplier)
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=g.user.id, action="DELETE_SUPPLIER", details=f"Deleted supplier: {name}")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({'message': f'Supplier "{name}" deleted successfully.'}), 200
