# Pesticide Management and Analytics System

A modern, full-stack, and responsive enterprise application for tracking pesticide products, supplier relations, inventory stock adjustments, sales transactions, printable invoice billing, PDF reporting, and database backups.

Built using **React.js + Bootstrap 5** (Frontend) and **Flask + SQLAlchemy (SQLite)** (Backend).

---

## Technology Stack

* **Frontend**: React.js, Vite, Bootstrap 5, Lucide Icons, Recharts (Data Visualization)
* **Backend**: Python 3, Flask, Flask-SQLAlchemy (SQLite database), Flask-JWT-Extended (Secure authentication), Flask-CORS, ReportLab (PDF compiling)
* **Design Theme**: Premium Forest Green & White layout, supporting full glassmorphism cards and dark mode variables.

---

## Directory Structure

```text
pestiside project/
├── backend/
│   ├── app.py                  # Flask REST API entry point
│   ├── config.py               # Flask environments config
│   ├── database.py             # SQLAlchemy init binding
│   ├── models.py               # Database schemas
│   ├── seed.py                 # Mock database populator script
│   ├── test_api.py             # Integration unittests
│   ├── requirements.txt        # Python package dependencies
│   ├── routes/                 # Endpoint blueprints
│   │   ├── auth.py             # JWT logins/registration and profiles
│   │   ├── categories.py       # Categories CRUD
│   │   ├── suppliers.py        # Suppliers CRUD
│   │   ├── products.py         # Products CRUD and queries
│   │   ├── inventory.py        # Adjustments and stock alerts
│   │   ├── billing.py          # POS billing and invoice checkouts
│   │   ├── analytics.py        # Dashboard KPIs and charts aggregation
│   │   └── reports.py          # PDF generation and CSV exports
│   └── utils/
│       ├── decorators.py       # Role access control guards
│       └── pdf_generator.py    # ReportLab layout engine
└── frontend/
    ├── vite.config.js          # Vite config
    ├── index.html              # HTML base container
    ├── package.json            # Node.js dependencies
    └── src/
        ├── main.jsx            # React app mount entrypoint
        ├── App.jsx             # Router definition
        ├── index.css           # Design tokens, grids, animations, and Dark Mode CSS
        ├── utils/
        │   └── api.js          # Interceptor Axios client
        ├── context/
        │   ├── AuthContext.jsx # JWT state manager
        │   └── ThemeContext.jsx# Dark Mode toggle manager
        ├── components/
        │   ├── Layout.jsx      # Navigation dashboard drawer frame
        │   ├── ProtectedRoute.jsx # Routing guard
        │   ├── ThemeToggle.jsx # Sun/Moon switcher
        │   └── StatCard.jsx    # Visual metric widget
        └── pages/
            ├── Login.jsx       # Login panel
            ├── Dashboard.jsx   # Charts and alerts summary
            ├── Products.jsx    # Pesticides catalog and forms
            ├── Categories.jsx  # Category CRUD view
            ├── Suppliers.jsx   # Supplier registry card lists
            ├── Inventory.jsx   # Stock control sheet and transaction history
            ├── Billing.jsx     # POS register checkout & printable invoice receipt
            ├── Sales.jsx       # Past sales invoices & PDF downloads
            └── Settings.jsx    # Profile, DB Backups, and audit logs
```

---

## Setup & Running Guide

Ensure you have **Python 3.8+** and **Node.js 18+** installed on your system.

### 1. Backend Server Setup

Navigate to the project root directory and run:

1. **Activate virtual environment**:
   * Windows PowerShell:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   * Windows Command Prompt:
     ```cmd
     venv\Scripts\activate.bat
     ```

2. **Verify dependencies installation** (If not already installed):
   ```bash
   pip install -r backend/requirements.txt
   ```

3. **Populate database with sample data** (Creates the SQLite DB and seeds test information):
   ```bash
   python backend/seed.py
   ```

4. **Start the Flask server**:
   ```bash
   python backend/app.py
   ```
   *The server runs on **`http://localhost:5000`**.*

### 2. Frontend React Client Setup

Open a new terminal window at the project root directory:

1. **Navigate to the frontend folder**:
   ```bash
   cd frontend
   ```

2. **Verify node packages installation** (If not already completed):
   ```bash
   npm install
   ```

3. **Run the Vite dev environment**:
   ```bash
   npm run dev
   ```
   *The client starts on **`http://localhost:5173`**.*

---

## Default Login Credentials

Use the following mock accounts to log in immediately:

* **Administrator Role**:
  * **Username**: `admin`
  * **Password**: `admin123`
  * *Access: Can view system audit logs, download backups, and trigger DB restores.*

* **Staff Role**:
  * **Username**: `staff`
  * **Password**: `staff123`
  * *Access: POS checkout billing, stock adjustments, and product registrations.*
