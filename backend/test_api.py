import unittest
import json
from app import create_app
from database import db
from models import User, Category, Product, Supplier

class PesticideSystemTestCase(unittest.TestCase):
    def setUp(self):
        # Configure app to use an in-memory SQLite DB for testing
        self.app = create_app({
            'TESTING': True,
            'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
            'SECRET_KEY': 'test-secret'
        })
        
        self.client = self.app.test_client()
        
        with self.app.app_context():
            db.create_all()
            
            # Create a mock supplier since it is required for products
            self.supplier = Supplier(name="Test Supplier Ltd", contact_name="Bob", phone="123", email="bob@test.com", address="Test")
            db.session.add(self.supplier)
            
            # Create a mock admin user
            self.admin = User(username="admin_test", email="admin_test@test.com", role="Admin", is_active=True)
            self.admin.set_password("password123")
            db.session.add(self.admin)
            
            db.session.commit()
            
            # Expose supplier ID
            self.supplier_id = self.supplier.id

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def test_auth_and_product_crud_flow(self):
        # 1. Login user
        login_payload = {
            'username': 'admin_test',
            'password': 'password123'
        }
        res = self.client.post('/api/auth/login', data=json.dumps(login_payload), content_type='application/json')
        self.assertEqual(res.status_code, 200)
        self.assertIn('Login successful.', res.get_json()['message'])

        # 2. Create a Category
        cat_payload = {
            'name': 'Fungicides',
            'description': 'Control fungal spores'
        }
        res = self.client.post('/api/categories', data=json.dumps(cat_payload), content_type='application/json')
        self.assertEqual(res.status_code, 201)
        cat_id = res.get_json()['category']['id']
        
        # 3. Create a Product
        prod_payload = {
            'name': 'Sulfur Clean',
            'code': 'CHEM-882',
            'category_id': cat_id,
            'supplier_id': self.supplier_id,
            'brand': 'BioGrow',
            'quantity': 50,
            'unit_price': 15.00,
            'purchase_price': 12.00,
            'selling_price': 19.99,
            'manufacturing_date': '2026-01-01',
            'expiry_date': '2027-01-01',
            'description': 'Protect crop vines'
        }
        res = self.client.post('/api/products', data=json.dumps(prod_payload), content_type='application/json')
        self.assertEqual(res.status_code, 201)
        prod_data = res.get_json()['product']
        self.assertEqual(prod_data['name'], 'Sulfur Clean')
        self.assertEqual(prod_data['quantity'], 50)
        self.assertEqual(prod_data['selling_price'], 19.99)
        
        # 4. Get Products list (assert filtered checks work)
        res = self.client.get('/api/products')
        self.assertEqual(res.status_code, 200)
        products_list = res.get_json()['products']
        self.assertEqual(len(products_list), 1)
        self.assertEqual(products_list[0]['code'], 'CHEM-882')

if __name__ == '__main__':
    unittest.main()
