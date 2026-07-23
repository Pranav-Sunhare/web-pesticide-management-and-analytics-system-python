from flask import Flask, jsonify, g, session
from flask_cors import CORS
from database import db
from config import Config
from models import User
import os

# Import blueprints
from routes.auth import auth_bp
from routes.categories import categories_bp
from routes.suppliers import suppliers_bp
from routes.products import products_bp
from routes.inventory import inventory_bp
from routes.billing import billing_bp
from routes.analytics import analytics_bp
from routes.reports import reports_bp

def create_app(config_overrides=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if config_overrides:
        app.config.update(config_overrides)
    
    # Configure CORS - Enable React app on port 5173 (and production origins) with credentials
    CORS(
        app, 
        resources={r"/api/*": {"origins": ["http://localhost:5173", "http://127.0.0.1:5173"]}}, 
        supports_credentials=True
    )
    
    # Initialize DB
    db.init_app(app)
    
    # Configure Session security
    app.config['SESSION_COOKIE_HTTPONLY'] = True
    app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
    app.config['SESSION_COOKIE_SECURE'] = False  # Set to True only in production with HTTPS
    
    @app.before_request
    def load_logged_in_user():
        user_id = session.get('user_id')
        if user_id is None:
            g.user = None
        else:
            g.user = User.query.get(user_id)


    # Register Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(categories_bp, url_prefix='/api/categories')
    app.register_blueprint(suppliers_bp, url_prefix='/api/suppliers')
    app.register_blueprint(products_bp, url_prefix='/api/products')
    app.register_blueprint(inventory_bp, url_prefix='/api/inventory')
    app.register_blueprint(billing_bp, url_prefix='/api/billing')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(reports_bp, url_prefix='/api/reports')

    # Root route for server health check
    @app.route('/')
    def index():
        return jsonify({
            'status': 'success',
            'message': 'Pesticide Management and Analytics System REST API is running.'
        }), 200

    # Ensure SQLite tables exist
    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    app = create_app()
    # Run locally on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
