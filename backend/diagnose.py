from app import create_app
from database import db
from models import User

app = create_app()
with app.app_context():
    staff = User.query.filter_by(username="staff").first()
    if staff:
        print(f"User: {staff.username}")
        # Test common inputs
        passwords_to_test = ["staff123", "staff456", "admin123", "admin456", "staff", "123456"]
        for pw in passwords_to_test:
            print(f"  Check '{pw}': {staff.check_password(pw)}")
