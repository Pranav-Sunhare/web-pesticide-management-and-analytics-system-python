from flask import Blueprint, request, jsonify, g
from models import Category, AuditLog
from database import db
from utils.decorators import login_required

categories_bp = Blueprint('categories', __name__)

@categories_bp.route('', methods=['GET'])
@login_required
def get_categories():
    categories = Category.query.order_by(Category.name).all()
    return jsonify([cat.to_dict() for cat in categories]), 200


@categories_bp.route('/<int:id>', methods=['GET'])
@login_required
def get_category(id):
    category = Category.query.get(id)
    if not category:
        return jsonify({'message': 'Category not found.'}), 404
    return jsonify(category.to_dict()), 200


@categories_bp.route('', methods=['POST'])
@login_required
def create_category():
    data = request.get_json() or {}
    name = data.get('name')
    description = data.get('description', '')
    
    if not name:
        return jsonify({'message': 'Category name is required.'}), 400
        
    if Category.query.filter_by(name=name).first():
        return jsonify({'message': f'Category "{name}" already exists.'}), 400
        
    category = Category(name=name, description=description)
    db.session.add(category)
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=g.user.id, action="CREATE_CATEGORY", details=f"Created category: {name}")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Category created successfully.',
        'category': category.to_dict()
    }), 201


@categories_bp.route('/<int:id>', methods=['PUT'])
@login_required
def update_category(id):
    category = Category.query.get(id)
    if not category:
        return jsonify({'message': 'Category not found.'}), 404
        
    data = request.get_json() or {}
    name = data.get('name')
    description = data.get('description')
    
    if name:
        existing = Category.query.filter_by(name=name).first()
        if existing and existing.id != id:
            return jsonify({'message': f'Category "{name}" already exists.'}), 400
        category.name = name
        
    if description is not None:
        category.description = description
        
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=g.user.id, action="UPDATE_CATEGORY", details=f"Updated category ID: {id} to name: {category.name}")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Category updated successfully.',
        'category': category.to_dict()
    }), 200


@categories_bp.route('/<int:id>', methods=['DELETE'])
@login_required
def delete_category(id):
    category = Category.query.get(id)
    if not category:
        return jsonify({'message': 'Category not found.'}), 404
        
    name = category.name
    db.session.delete(category)
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=g.user.id, action="DELETE_CATEGORY", details=f"Deleted category: {name}")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({'message': f'Category "{name}" and all associated products deleted successfully.'}), 200
