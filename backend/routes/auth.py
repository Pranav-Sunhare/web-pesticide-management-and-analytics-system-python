from flask import Blueprint, request, jsonify, session, g
from database import db
from models import User, AuditLog
from utils.decorators import login_required, admin_required

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'message': 'Username and password are required.'}), 400
        
    user = User.query.filter_by(username=username).first()
    
    if not user or not user.check_password(password):
        return jsonify({'message': 'Invalid username or password.'}), 401
        
    if not user.is_active:
        return jsonify({'message': 'This account is suspended/locked. Contact the Admin.'}), 403
        
    # Configure Flask session
    session.clear()
    session['user_id'] = user.id
    
    # Audit log
    log = AuditLog(user_id=user.id, action="USER_LOGIN", details=f"User {username} logged in successfully.")
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Login successful.',
        'user': user.to_dict()
    }), 200


@auth_bp.route('/logout', methods=['POST'])
def logout():
    user_id = session.get('user_id')
    if user_id:
        user = User.query.get(user_id)
        username = user.username if user else "Unknown"
        log = AuditLog(user_id=user_id, action="USER_LOGOUT", details=f"User {username} logged out.")
        db.session.add(log)
        db.session.commit()
        
    session.clear()
    return jsonify({'message': 'Logged out successfully.'}), 200


@auth_bp.route('/current-user', methods=['GET'])
@login_required
def get_current_user():
    return jsonify({'user': g.user.to_dict()}), 200


# --- Security Question Password Reset Flow ---

@auth_bp.route('/forgot-password', methods=['POST'])
def get_security_question():
    data = request.get_json() or {}
    username = data.get('username')
    
    if not username:
        return jsonify({'message': 'Username is required.'}), 400
        
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'message': 'No account found with that username.'}), 404
        
    if not user.is_active:
        return jsonify({'message': 'This account has been locked or suspended. Contact Admin.'}), 403
        
    if not user.security_question:
        return jsonify({'message': 'No security question is configured for this account. Contact Admin to reset.'}), 400
        
    return jsonify({
        'question': user.security_question,
        'message': 'Security question retrieved.'
    }), 200


@auth_bp.route('/verify-security-answer', methods=['POST'])
def verify_security_answer():
    data = request.get_json() or {}
    username = data.get('username')
    answer = data.get('answer')
    
    if not username or not answer:
        return jsonify({'message': 'Username and security answer are required.'}), 400
        
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'message': 'User not found.'}), 404
        
    if not user.is_active:
        return jsonify({'message': 'This account has been locked or suspended. Contact Admin.'}), 403
        
    if user.failed_attempts >= 5:
        user.is_active = False
        db.session.commit()
        return jsonify({'message': 'This account has been locked due to too many failed recovery attempts. Contact Admin.'}), 403
        
    if not user.check_security_answer(answer):
        user.failed_attempts += 1
        db.session.commit()
        
        if user.failed_attempts >= 5:
            user.is_active = False
            db.session.commit()
            return jsonify({'message': 'Account locked! Too many incorrect answers. Please contact Admin.'}), 403
            
        attempts_left = 5 - user.failed_attempts
        return jsonify({'message': f'Incorrect security answer. {attempts_left} attempts remaining.'}), 400
        
    # Successful validation
    user.failed_attempts = 0
    session['reset_user_id'] = user.id  # Establish temporary reset session
    db.session.commit()
    
    return jsonify({'message': 'Security answer verified successfully. You may now reset your password.'}), 200


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    reset_user_id = session.get('reset_user_id')
    if not reset_user_id:
        return jsonify({'message': 'Unauthorized reset session. Please verify security question first.'}), 401
        
    data = request.get_json() or {}
    new_password = data.get('password')
    
    if not new_password:
        return jsonify({'message': 'New password is required.'}), 400
        
    user = User.query.get(reset_user_id)
    if not user:
        session.pop('reset_user_id', None)
        return jsonify({'message': 'User account not found.'}), 404
        
    user.set_password(new_password)
    user.failed_attempts = 0
    db.session.commit()
    
    # Audit log
    log = AuditLog(user_id=user.id, action="PASSWORD_RESET_QUESTION", details=f"User {user.username} reset password via security question.")
    db.session.add(log)
    db.session.commit()
    
    # Clear password reset session
    session.pop('reset_user_id', None)
    
    return jsonify({'message': 'Password has been reset successfully. Please log in.'}), 200


# --- Admin Employee Management Endpoints (Admin Only) ---

@auth_bp.route('/employees', methods=['GET'])
@admin_required()
def get_employees():
    employees = User.query.order_by(User.id.desc()).all()
    return jsonify([emp.to_dict() for emp in employees]), 200


@auth_bp.route('/employees', methods=['POST'])
@admin_required()
def create_employee():
    data = request.get_json() or {}
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'Employee')
    security_question = data.get('security_question', "What is your pet's name?")
    security_answer = data.get('security_answer', 'admin')
    
    if not username or not email or not password or not security_question or not security_answer:
        return jsonify({'message': 'Username, email, password, security question, and answer are required.'}), 400
        
    if role not in ['Admin', 'Employee']:
        return jsonify({'message': 'Invalid role. Role must be Admin or Employee.'}), 400
        
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Username already exists.'}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email already registered.'}), 400
        
    new_emp = User(
        username=username, 
        email=email, 
        role=role, 
        is_active=True,
        security_question=security_question
    )
    new_emp.set_password(password)
    new_emp.set_security_answer(security_answer)
    
    db.session.add(new_emp)
    db.session.commit()
    
    # Audit log
    log = AuditLog(
        user_id=g.user.id,
        action="CREATE_USER",
        details=f"Admin created user account: {username} (Role: {role})"
    )
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Employee account created successfully.',
        'user': new_emp.to_dict()
    }), 201


@auth_bp.route('/employees/<int:id>', methods=['PUT'])
@admin_required()
def update_employee(id):
    emp = User.query.get(id)
    if not emp:
        return jsonify({'message': 'Employee not found.'}), 404
        
    data = request.get_json() or {}
    username = data.get('username')
    email = data.get('email')
    role = data.get('role')
    is_active = data.get('is_active')
    can_manage_products = data.get('can_manage_products')
    security_question = data.get('security_question')
    security_answer = data.get('security_answer')
    
    if username and username != emp.username:
        if User.query.filter_by(username=username).first():
            return jsonify({'message': 'Username already taken.'}), 400
        emp.username = username
        
    if email and email != emp.email:
        if User.query.filter_by(email=email).first():
            return jsonify({'message': 'Email already registered.'}), 400
        emp.email = email
        
    if role:
        if role not in ['Admin', 'Employee']:
            return jsonify({'message': 'Invalid role. Role must be Admin or Employee.'}), 400
        emp.role = role
        
    if is_active is not None:
        # Prevent self-deactivation
        if id == g.user.id and not is_active:
            return jsonify({'message': 'You cannot deactivate your own account.'}), 400
        emp.is_active = is_active
        if is_active:
            emp.failed_attempts = 0 # Reset lock counters upon activation
            
    if can_manage_products is not None:
        emp.can_manage_products = can_manage_products
        
    if security_question:
        emp.security_question = security_question
        
    if security_answer:
        emp.set_security_answer(security_answer)
        
    db.session.commit()
    
    # Audit log
    log = AuditLog(
        user_id=g.user.id,
        action="UPDATE_USER",
        details=f"Admin updated details of user: {emp.username}"
    )
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        'message': 'Employee account updated successfully.',
        'user': emp.to_dict()
    }), 200


@auth_bp.route('/employees/<int:id>/reset-password', methods=['POST'])
@admin_required()
def admin_reset_employee_password(id):
    emp = User.query.get(id)
    if not emp:
        return jsonify({'message': 'Employee not found.'}), 404
        
    data = request.get_json() or {}
    new_password = data.get('password')
    security_question = data.get('security_question')
    security_answer = data.get('security_answer')
    
    if not new_password and not security_question and not security_answer:
        return jsonify({'message': 'Please provide at least one credential field to update.'}), 400
        
    if new_password:
        emp.set_password(new_password)
        
    if security_question:
        emp.security_question = security_question
        
    if security_answer:
        emp.set_security_answer(security_answer)
        
    emp.failed_attempts = 0
    db.session.commit()
    
    # Audit log
    log = AuditLog(
        user_id=g.user.id,
        action="USER_PASSWORD_RESET_ADMIN",
        details=f"Admin updated credentials for user: {emp.username}"
    )
    db.session.add(log)
    db.session.commit()
    
    return jsonify({'message': f'Credentials for user {emp.username} updated successfully.'}), 200


@auth_bp.route('/employees/<int:id>', methods=['DELETE'])
@admin_required()
def delete_employee(id):
    if id == g.user.id:
        return jsonify({'message': 'You cannot delete your own admin account.'}), 400
        
    emp = User.query.get(id)
    if not emp:
        return jsonify({'message': 'Employee not found.'}), 404
        
    username = emp.username
    db.session.delete(emp)
    db.session.commit()
    
    # Audit log
    log = AuditLog(
        user_id=g.user.id,
        action="DELETE_USER",
        details=f"Admin deleted user account: {username}"
    )
    db.session.add(log)
    db.session.commit()
    
    return jsonify({'message': f'User {username} deleted successfully.'}), 200
