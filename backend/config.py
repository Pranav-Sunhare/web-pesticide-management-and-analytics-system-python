import os
from datetime import timedelta

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'pesticide-management-system-secret-key-12345')
    
    # SQLAlchemy configuration
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    SQLALCHEMY_DATABASE_URI = 'sqlite:///' + os.path.join(BASE_DIR, 'instance', 'pesticides.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # SMTP configuration for Forgot Password OTP
    MAIL_SERVER = os.environ.get('MAIL_SERVER', 'smtp.gmail.com')
    MAIL_PORT = int(os.environ.get('MAIL_PORT', 587))
    MAIL_USE_TLS = os.environ.get('MAIL_USE_TLS', 'True') == 'True'
    MAIL_USERNAME = os.environ.get('MAIL_USERNAME', '')
    MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD', '')
    
    # Backups directory
    BACKUP_DIR = os.path.join(BASE_DIR, 'instance', 'backups')
    
    # Create required directories if they don't exist
    os.makedirs(os.path.join(BASE_DIR, 'instance'), exist_ok=True)
    os.makedirs(BACKUP_DIR, exist_ok=True)

