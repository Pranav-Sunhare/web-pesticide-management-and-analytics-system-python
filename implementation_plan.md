# Implementation Plan - Pesticide Management and Analytics System

This plan outlines the architecture, database schema, directory structure, API routes, frontend components, and styling rules for creating the full-stack Pesticide Management and Analytics System.

---

## Architecture Overview

The application will follow a classic client-server model:
- **Frontend**: A modern React application bootstrapped with Vite, styled with Bootstrap 5, custom CSS (Green/White theme with dark mode support), and React Router DOM. It will use React Context API for state management and Recharts or Chart.js for visualization.
- **Backend**: A Flask REST API structured into routing blueprints, using Flask-SQLAlchemy for database ORM (SQLite for simple development setup), Flask-JWT-Extended for authentication, and standard Python libraries for export & reports.
- **Database**: SQLite (stored locally as `backend/instance/pesticides.db`) mapping products, categories, suppliers, users, transactions, billing, and audit logs.

---

## Directory Structure

We will organize the code into `frontend` and `backend` directories within the project workspace `c:\Users\asus\Music\pestiside project`:

```text
pestiside project/
├── backend/
│   ├── app.py                  # Flask Application Entry Point
│   ├── config.py               # Flask Configuration Settings
│   ├── database.py             # Database Initialization
│   ├── models.py               # SQLAlchemy Database Models
│   ├── seed.py                 # Initial Database Seed Script
│   ├── requirements.txt        # Python Dependencies
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth.py             # Login, Register, Profile Management
│   │   ├── categories.py       # Category CRUD
│   │   ├── suppliers.py        # Supplier CRUD
│   │   ├── products.py         # Product CRUD, Alerts, and Low Stock Checks
│   │   ├── inventory.py        # Stock Transactions and History
│   │   ├── billing.py          # Invoice Generation and Sales Tracking
│   │   ├── analytics.py        # Chart and Metrics Endpoints
│   │   └── reports.py          # PDF Generation and Data Exports
│   └── utils/
│       ├── __init__.py
│       ├── decorators.py       # Role verification helper decorator
│       └── pdf_generator.py    # ReportLab PDF creation utility
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── src/
    │   ├── main.jsx
    │   ├── index.css           # Global Custom CSS, Theme Tokens, Dark Mode
    │   ├── App.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx # JWT State, Login/Logout actions
    │   │   └── ThemeContext.jsx# Dark/Light Mode state
    │   ├── components/
    │   │   ├── Layout.jsx      # Dashboard Shell (Sidebar + Top Navbar)
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── StatCard.jsx    # Visual KPI card for dashboard
    │   │   └── ThemeToggle.jsx # Theme toggle switcher
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx   # Metrics, Recharts graphs, and low stock warnings
    │   │   ├── Products.jsx    # Product list, filters, details, CRUD modals
    │   │   ├── Categories.jsx  # Category CRUD view
    │   │   ├── Suppliers.jsx   # Supplier CRUD view
    │   │   ├── Inventory.jsx   # Stock control (In/Out), transaction list, alerts
    │   │   ├── Billing.jsx     # POS invoice screen with cart, custom billing form
    │   │   ├── InvoiceDetail.jsx # Printable invoice template & receipt download
    │   │   ├── Sales.jsx       # Sales reports table and analytics breakdown
    │   │   ├── Analytics.jsx   # Interactive charts and graphs
    │   │   └── Settings.jsx    # Backup/Restore database, audit logs, account profile
    │   └── utils/
    │       └── api.js          # Centralized axios client with JWT interceptors
```

---

## Database Schema (SQLAlchemy Models)

We will define the following models:
1. **User**:
   - `id` (Integer, PK)
   - `username` (String, unique, index)
   - `email` (String, unique)
   - `password_hash` (String)
   - `role` (String: 'admin' or 'staff')
   - `created_at` (DateTime)
2. **Category**:
   - `id` (Integer, PK)
   - `name` (String, unique, index)
   - `description` (Text)
   - `created_at` (DateTime)
3. **Supplier**:
   - `id` (Integer, PK)
   - `name` (String, index)
   - `contact_name` (String)
   - `phone` (String)
   - `email` (String)
   - `address` (Text)
   - `created_at` (DateTime)
4. **Product**:
   - `id` (Integer, PK)
   - `name` (String, index)
   - `code` (String, unique, index)
   - `category_id` (Integer, FK to Category)
   - `supplier_id` (Integer, FK to Supplier)
   - `brand` (String)
   - `quantity` (Integer) - *Updated on stock in/out and sales*
   - `unit_price` (Float)
   - `purchase_price` (Float)
   - `selling_price` (Float)
   - `manufacturing_date` (Date)
   - `expiry_date` (Date, index)
   - `description` (Text)
   - `created_at` (DateTime)
5. **InventoryTransaction**:
   - `id` (Integer, PK)
   - `product_id` (Integer, FK to Product)
   - `type` (String: 'stock_in' or 'stock_out')
   - `quantity` (Integer)
   - `reason` (String)
   - `date` (DateTime)
   - `user_id` (Integer, FK to User)
6. **Invoice**:
   - `id` (Integer, PK)
   - `invoice_number` (String, unique, index)
   - `customer_name` (String)
   - `customer_phone` (String)
   - `date` (DateTime, index)
   - `subtotal` (Float)
   - `tax_rate` (Float) - *e.g., 18.0% GST*
   - `tax_amount` (Float)
   - `discount` (Float)
   - `total_amount` (Float)
   - `payment_mode` (String: 'cash', 'card', 'upi', 'credit')
   - `user_id` (Integer, FK to User)
7. **InvoiceItem**:
   - `id` (Integer, PK)
   - `invoice_id` (Integer, FK to Invoice)
   - `product_id` (Integer, FK to Product)
   - `quantity` (Integer)
   - `unit_price` (Float)
   - `total_price` (Float)
8. **AuditLog**:
   - `id` (Integer, PK)
   - `user_id` (Integer, FK to User)
   - `action` (String)
   - `details` (Text)
   - `timestamp` (DateTime)

---

## API Design Matrix

| Endpoint | Method | Role | Description |
|---|---|---|---|
| `/api/auth/register` | POST | Admin | Register a new user (admin/staff) |
| `/api/auth/login` | POST | Public | Authenticate user and return JWT |
| `/api/auth/profile` | GET/PUT | Auth | Fetch/update current user details |
| `/api/auth/users` | GET/DELETE | Admin | View/remove system users |
| `/api/categories` | GET/POST | Auth | List/create categories |
| `/api/categories/<id>` | PUT/DELETE | Auth | Edit/delete categories |
| `/api/suppliers` | GET/POST | Auth | List/create suppliers |
| `/api/suppliers/<id>` | PUT/DELETE | Auth | Edit/delete suppliers |
| `/api/products` | GET/POST | Auth | List/create products (includes search, filter, paginate) |
| `/api/products/<id>` | GET/PUT/DELETE | Auth | Details/update/delete product |
| `/api/inventory/transaction` | POST | Auth | Perform stock in/out transaction |
| `/api/inventory/transactions` | GET | Auth | Fetch historical transaction logs |
| `/api/inventory/alerts` | GET | Auth | Get low-stock (<10 items) and expired products |
| `/api/billing/create` | POST | Auth | Create invoice, subtract inventory quantities, log audit trail |
| `/api/billing/history` | GET | Auth | List past invoices with search and filters |
| `/api/billing/invoice/<id>` | GET | Auth | Retrieve detailed invoice by ID (JSON representation) |
| `/api/analytics/dashboard` | GET | Auth | Core metrics: totals, low stock count, expired count, sales revenue |
| `/api/analytics/charts` | GET | Auth | Data format for monthly sales, category split, low-stock distribution |
| `/api/reports/pdf/<type>` | GET | Auth | Generate and download PDF for `products`, `sales`, `inventory`, `suppliers`, `expiry` |
| `/api/reports/export/<type>`| GET | Auth | Export data as CSV/Excel |
| `/api/system/backup` | POST | Admin | Create DB SQL dump backup |
| `/api/system/restore` | POST | Admin | Restore DB from a selected SQL dump |
| `/api/system/logs` | GET | Admin | View system audit logs |

---

## UI/UX Design System (Green/White + Dark Mode)

The UI will be themed around a clean, professional agricultural scheme:
- **Light Theme**:
  - Primary Accent: Forest Green (`#1E5631` / HSL `140, 48%, 23%`)
  - Secondary Accent: Mint Green (`#A0E2B8` / HSL `142, 50%, 76%`)
  - Surface Background: Pure White (`#FFFFFF`)
  - Background Neutral: Light Gray (`#F7F9FB`)
  - Text Color: Charcoal (`#2C3E50`)
- **Dark Theme**:
  - Primary Accent: Bright Emerald (`#2ECC71`)
  - Surface Background: Dark Slate (`#1E272C`)
  - Background Neutral: Deep Charcoal (`#12181B`)
  - Text Color: Off-White (`#ECF0F1`)

Interactive features include:
- **Responsive Layout**: Sidebar collapsible on tablet/mobile screens.
- **Micro-Animations**: Elevating cards on hover, fading in routes, and clicking scale effects on primary actions.
- **Glassmorphism**: Sleek statistics dashboard banners using a blurred frost effect.

---

## Verification Plan

We will perform comprehensive automated and manual verification:

### Automated Checks
- **Linting**: Run code structure checks.
- **Server Health**: API routes should respond with valid JSON and expected status codes.
- **API Tests**: Create a small script `backend/test_api.py` to assert correct behavior for auth register/login, categories, and products endpoints.

### Manual Verification
1. **Mock Seed Checks**: Populate the db with mock data and check that the charts render correctly on the React Dashboard.
2. **Responsive Sidebar**: Shrink window size to verify sidebar turns into a hamburger overlay.
3. **Dark Mode Toggle**: Toggle theme, verifying CSS custom properties switch variables and preserve contrast.
4. **Billing & Print**: Add items to the billing page, input customer details, generate invoice, click print, and inspect print layouts.
5. **Excel/CSV and PDF Download**: Click reports download button, inspect generated CSV, and check PDF layout using standard readers.

---

## Open Questions

> [!IMPORTANT]
> 1. Do you have a preferred port configuration for the local development server (e.g., frontend on `5173`, backend Flask on `5000`)?
> 2. For PDF generation, is **ReportLab** (or browser `window.print` styling) sufficient? ReportLab runs on the Python server to return a downloadable raw PDF byte stream, while `window.print` offers a print-preview layout in React. We propose using standard ReportLab on the backend for standard report queries and a print stylesheet on the frontend for invoices.
