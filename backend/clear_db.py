from app import create_app
from database import db
from models import User

def clear_db():
    app = create_app()
    with app.app_context():
        print("Clearing all data from database...")
        
        # Drop all tables and recreate them to reset constraints and autoincrements
        db.drop_all()
        db.create_all()
        print("Database structure successfully reset.")
        
        # Re-add initial users so you can log in
        admin_user = User(username="admin", email="admin@shreeharikrishi.com", role="Admin", is_active=True, can_manage_products=True)
        admin_user.set_password("admin123")
        admin_user.security_question = "What is your primary store location?"
        admin_user.set_security_answer("hyderabad")
        
        staff_user = User(username="staff", email="staff@shreeharikrishi.com", role="Employee", is_active=True, can_manage_products=True)
        staff_user.set_password("staff123")
        staff_user.security_question = "What is your primary store location?"
        staff_user.set_security_answer("hyderabad")
        
        db.session.add(admin_user)
        db.session.add(staff_user)
        db.session.commit()
        
        print("Initial users created successfully:")
        print("  - Admin: username: 'admin', password: 'admin123'")
        print("  - Staff: username: 'staff', password: 'staff123'")
        print("Ready for clean data input!")

if __name__ == "__main__":
    clear_db()
