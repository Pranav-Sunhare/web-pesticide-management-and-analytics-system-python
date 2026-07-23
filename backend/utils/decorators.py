from functools import wraps
from flask import jsonify, g

def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if g.user is None or not g.user.is_active:
            return jsonify({'message': 'Authorization required. Access denied.'}), 401
        return fn(*args, **kwargs)
    return wrapper

def admin_required():
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if g.user is None or not g.user.is_active or g.user.role != 'Admin':
                return jsonify({'message': 'Admin access required.'}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def audit_log_action(action_name):
    """
    Decorator/helper to easily write to the audit log.
    Can be called manually inside routes to record details.
    """
    from database import db
    from models import AuditLog
    
    def log_action(user_id, details):
        try:
            log = AuditLog(user_id=user_id, action=action_name, details=details)
            db.session.add(log)
            db.session.commit()
        except Exception as e:
            print(f"Error writing audit log: {e}")
            db.session.rollback()
            
    return log_action
