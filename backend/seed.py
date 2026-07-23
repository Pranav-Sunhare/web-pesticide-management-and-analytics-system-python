from datetime import datetime, date, timedelta
from app import create_app
from database import db
from models import User, Category, Supplier, Product, InventoryTransaction, Invoice, InvoiceItem, AuditLog

def seed_database():
    app = create_app()
    with app.app_context():
        print("Starting database seeding...")
        
        # 1. Clear existing database tables
        db.drop_all()
        db.create_all()
        print("Database tables cleared and re-created.")
        
        # 2. Add Users
        admin_user = User(username="admin", email="admin@agro.com", role="Admin", is_active=True, can_manage_products=True)
        admin_user.set_password("admin123")
        admin_user.security_question = "What is your primary store location?"
        admin_user.set_security_answer("hyderabad")
        
        staff_user = User(username="staff", email="staff@agro.com", role="Employee", is_active=True, can_manage_products=True)
        staff_user.set_password("staff123")
        staff_user.security_question = "What is your primary store location?"
        staff_user.set_security_answer("hyderabad")
        
        db.session.add(admin_user)
        db.session.add(staff_user)
        db.session.flush() # Populate IDs
        
        print("Added users: admin/admin123 (Admin), staff/staff123 (Employee)")
        
        # 3. Add Categories
        categories = [
            Category(name="Insecticides", description="Chemicals used to control insects by killing them or preventing their behavior."),
            Category(name="Herbicides", description="Pesticides used to kill unwanted plants or weeds."),
            Category(name="Fungicides", description="Pesticides used to prevent or cure fungal diseases in crops."),
            Category(name="Rodenticides", description="Pesticides specifically designed to eliminate rodents like mice and rats."),
            Category(name="Biopesticides", description="Natural pest control agents derived from animals, plants, and microorganisms.")
        ]
        db.session.add_all(categories)
        db.session.flush()
        print("Added Categories.")
        
        # 4. Add Suppliers
        suppliers = [
            Supplier(name="GreenAgro Ltd", contact_name="John Doe", phone="+1-555-0199", email="john@greenagro.com", address="101 Agriculture Lane, Midwest City"),
            Supplier(name="BioShield Chem", contact_name="Sarah Connor", phone="+1-555-0145", email="sales@bioshield.com", address="54 Industrial Circle, East Coast"),
            Supplier(name="Global Farm Solutions", contact_name="Raj Patel", phone="+91-98765-43210", email="raj@globalfarm.in", address="Agri-Tech Zone, Sector 4, Hyderabad, India"),
            Supplier(name="PureCrop Co.", contact_name="Emma Watson", phone="+1-555-0182", email="contact@purecrop.com", address="78 Green Field Road, Portland, OR")
        ]
        db.session.add_all(suppliers)
        db.session.flush()
        print("Added Suppliers.")
        
        # Get category objects
        insecticides = categories[0]
        herbicides = categories[1]
        fungicides = categories[2]
        rodenticides = categories[3]
        biopesticides = categories[4]
        
        # Get supplier objects
        greenagro = suppliers[0]
        bioshield = suppliers[1]
        globalfarm = suppliers[2]
        purecrop = suppliers[3]
        
        today = date.today()
        
        # 5. Add Products (with diverse stock states: healthy, low stock, expired, soon to expire)
        products = [
            # Insecticides
            Product(
                name="BugBlaster Extra", code="PEST-001", brand="AgroGuard",
                category_id=insecticides.id, supplier_id=greenagro.id,
                quantity=150, unit_price=10.0, purchase_price=8.0, selling_price=14.99,
                manufacturing_date=today - timedelta(days=120),
                expiry_date=today + timedelta(days=365), # Expiring in 1 year
                description="Broad-spectrum insecticide for controlling aphids, beetles, and spider mites on vegetables."
            ),
            Product(
                name="EcoNeem Liquid", code="PEST-002", brand="GreenAgro",
                category_id=biopesticides.id, supplier_id=greenagro.id,
                quantity=5, unit_price=18.0, purchase_price=15.0, selling_price=24.99,
                manufacturing_date=today - timedelta(days=90),
                expiry_date=today + timedelta(days=20), # Low Stock AND Expiring in 20 days
                description="Organic cold-pressed neem oil concentrate. Safe for organic farming."
            ),
            Product(
                name="TermiShield Dust", code="PEST-003", brand="BioShield",
                category_id=insecticides.id, supplier_id=bioshield.id,
                quantity=200, unit_price=12.0, purchase_price=9.5, selling_price=18.50,
                manufacturing_date=today - timedelta(days=400),
                expiry_date=today - timedelta(days=10), # EXPIRED 10 days ago
                description="Professional-grade termite control powder for wood-eating insect control."
            ),
            # Herbicides
            Product(
                name="WeedKiller Plus", code="PEST-004", brand="CropTech",
                category_id=herbicides.id, supplier_id=globalfarm.id,
                quantity=80, unit_price=22.0, purchase_price=17.0, selling_price=32.99,
                manufacturing_date=today - timedelta(days=180),
                expiry_date=today + timedelta(days=180),
                description="Non-selective post-emergent herbicide for annual grass and weed control."
            ),
            Product(
                name="GrassGuard Select", code="PEST-005", brand="PureCrop",
                category_id=herbicides.id, supplier_id=purecrop.id,
                quantity=3, unit_price=35.0, purchase_price=28.0, selling_price=49.99,
                manufacturing_date=today - timedelta(days=60),
                expiry_date=today + timedelta(days=400), # LOW STOCK (3 units)
                description="Selective pre-emergent herbicide for lawns and crop protection."
            ),
            # Fungicides
            Product(
                name="FungiCure Spray", code="PEST-006", brand="BioShield",
                category_id=fungicides.id, supplier_id=bioshield.id,
                quantity=95, unit_price=15.0, purchase_price=11.0, selling_price=21.99,
                manufacturing_date=today - timedelta(days=150),
                expiry_date=today + timedelta(days=210),
                description="Liquid copper fungicide for control of black spot, powdery mildew, and rust diseases."
            ),
            Product(
                name="SulfurShield Dust", code="PEST-007", brand="GlobalFarm",
                category_id=fungicides.id, supplier_id=globalfarm.id,
                quantity=12, unit_price=8.5, purchase_price=6.0, selling_price=11.99,
                manufacturing_date=today - timedelta(days=360),
                expiry_date=today + timedelta(days=5), # Expiring in 5 days
                description="Fungicide and miticide dust for vegetable gardens and vineyard powdery mildew control."
            ),
            # Rodenticides
            Product(
                name="RatRiddance Blocks", code="PEST-008", brand="AgroGuard",
                category_id=rodenticides.id, supplier_id=greenagro.id,
                quantity=0, unit_price=5.0, purchase_price=3.5, selling_price=7.99,
                manufacturing_date=today - timedelta(days=200),
                expiry_date=today + timedelta(days=120), # OUT OF STOCK (0 units)
                description="All-weather rodenticide bait blocks. Extremely attractive to mice and rats."
            ),
            Product(
                name="RodentZap Pellets", code="PEST-009", brand="PureCrop",
                category_id=rodenticides.id, supplier_id=purecrop.id,
                quantity=110, unit_price=9.0, purchase_price=7.0, selling_price=13.50,
                manufacturing_date=today - timedelta(days=500),
                expiry_date=today - timedelta(days=60), # EXPIRED 2 months ago
                description="Fast-acting acute rodenticide pellets for rapid agricultural rodent management."
            )
        ]
        db.session.add_all(products)
        db.session.flush()
        print("Added Products.")
        
        # 6. Add Inventory Transactions for Products (Stocking in initial quantities)
        transactions = []
        for p in products:
            if p.quantity > 0:
                transactions.append(
                    InventoryTransaction(
                        product_id=p.id,
                        type="stock_in",
                        quantity=p.quantity,
                        reason="Initial database stock loading",
                        date=datetime.utcnow() - timedelta(days=20),
                        user_id=admin_user.id
                    )
                )
        db.session.add_all(transactions)
        
        # 7. Add Historical Invoices for Analytics Charts (Spanning past 5-6 months)
        # We need historical records to make the charts look interesting!
        invoice_dates = [
            datetime.utcnow() - timedelta(days=150),  # ~5 months ago
            datetime.utcnow() - timedelta(days=120),  # ~4 months ago
            datetime.utcnow() - timedelta(days=90),   # ~3 months ago
            datetime.utcnow() - timedelta(days=60),   # ~2 months ago
            datetime.utcnow() - timedelta(days=30),   # ~1 month ago
            datetime.utcnow() - timedelta(days=5),    # ~5 days ago
            datetime.utcnow() - timedelta(days=1)     # Yesterday
        ]
        
        customers = [
            ("Bob Vance", "555-1234"),
            ("Alice Smith", "555-5678"),
            ("Farmer John", "555-9012"),
            ("Sunny Meadows Farm", "555-3456"),
            ("Green Valley Crops", "555-7890"),
            ("David Lee", "555-6543"),
            ("Richard Miller", "555-8765")
        ]
        
        # Create Invoices
        for idx, (inv_date, (cust_name, cust_phone)) in enumerate(zip(invoice_dates, customers)):
            # Generate invoice items
            p1 = products[0] # BugBlaster selling_price: 14.99
            p2 = products[3] # WeedKiller selling_price: 32.99
            p3 = products[5] # FungiCure selling_price: 21.99
            
            # Subtotal calculations
            sub = 0.0
            inv_items = []
            
            # Select different mixes based on index
            if idx % 3 == 0:
                # 3 items of p1, 1 item of p2
                inv_items.append((p1, 3))
                inv_items.append((p2, 1))
            elif idx % 3 == 1:
                # 2 items of p2, 2 items of p3
                inv_items.append((p2, 2))
                inv_items.append((p3, 2))
            else:
                # 5 items of p1, 1 item of p3
                inv_items.append((p1, 5))
                inv_items.append((p3, 1))
                
            invoice_subtotal = 0.0
            invoice_items_objects = []
            
            # Create Invoice items
            for p, qty in inv_items:
                total_p = p.selling_price * qty
                invoice_subtotal += total_p
                
                inv_item = InvoiceItem(
                    product_id=p.id,
                    quantity=qty,
                    unit_price=p.selling_price,
                    total_price=total_p
                )
                invoice_items_objects.append(inv_item)
                
            discount = 5.0 if invoice_subtotal > 50 else 0.0
            tax_rate = 18.0
            tax_amount = round((invoice_subtotal - discount) * (tax_rate / 100.0), 2)
            total_amount = round((invoice_subtotal - discount) + tax_amount, 2)
            
            invoice_num = f"INV-{inv_date.strftime('%Y%m%d')}-00{idx+1}"
            
            invoice = Invoice(
                invoice_number=invoice_num,
                customer_name=cust_name,
                customer_phone=cust_phone,
                date=inv_date,
                subtotal=round(invoice_subtotal, 2),
                tax_rate=tax_rate,
                tax_amount=tax_amount,
                discount=discount,
                total_amount=total_amount,
                payment_mode="cash" if idx % 2 == 0 else "upi",
                user_id=staff_user.id
            )
            
            db.session.add(invoice)
            db.session.flush() # Populate invoice.id
            
            for item in invoice_items_objects:
                item.invoice_id = invoice.id
                db.session.add(item)
                
            # Log sales outflows
            for p, qty in inv_items:
                db.session.add(
                    InventoryTransaction(
                        product_id=p.id,
                        type="stock_out",
                        quantity=qty,
                        reason=f"Sold via: {invoice_num}",
                        date=inv_date,
                        user_id=staff_user.id
                    )
                )
                
        # 8. Add Audit Logs
        db.session.add(AuditLog(user_id=admin_user.id, action="SYSTEM_INIT", details="System initialized and database seeded successfully."))
        db.session.add(AuditLog(user_id=admin_user.id, action="USER_REGISTRATION", details="Admin account initialized."))
        db.session.add(AuditLog(user_id=admin_user.id, action="USER_REGISTRATION", details="Staff account initialized."))
        
        db.session.commit()
        print("Database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
