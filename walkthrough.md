# Walkthrough - Pesticide Management and Analytics System

![AgroPest Dashboard Dark Theme Mockup](C:/Users/asus/.gemini/antigravity/brain/68ee028e-8009-4e26-a7ad-b367ca800eb5/agropest_dashboard_mockup_1783018272698.png)

This document summarizes the files created, API verification results, and commands to run the completed application.

---

## What was Built

### 1. Flask Backend & REST APIs
* [app.py](file:///c:/Users/asus/Music/pestiside%20project/backend/app.py): The application entry point which hooks configurations, registers routes, sets up SQLite tables, and establishes CORS.
* [config.py](file:///c:/Users/asus/Music/pestiside%20project/backend/config.py): Flask parameters for SQLAlchemy databases, JSON Web Token secret keys, token lifecycles, and database backup directory paths.
* [database.py](file:///c:/Users/asus/Music/pestiside%20project/backend/database.py): Simple database handle wrapping SQLAlchemy.
* [models.py](file:///c:/Users/asus/Music/pestiside%20project/backend/models.py): Defines the database schema mappings (Users, Categories, Suppliers, Products, InventoryTransactions, Invoices, InvoiceItems, and AuditLogs).
* [seed.py](file:///c:/Users/asus/Music/pestiside%20project/backend/seed.py): Seeds database with admin/staff users, realistic chemical SKUs, supplier contact cards, and historical POS invoices for monthly revenue charts.
* [test_api.py](file:///c:/Users/asus/Music/pestiside%20project/backend/test_api.py): Unittest suite executing integration checks against authentication registries and product catalog entries.
* **Routes Blueprint**:
  * [auth.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/auth.py): Handles logins, registration, profile updates, and admin user listings.
  * [categories.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/categories.py): Categories CRUD.
  * [suppliers.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/suppliers.py): Suppliers contact registries.
  * [products.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/products.py): Products paginated CRUD, search, and filters.
  * [inventory.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/inventory.py): In/Out stock transactions, logs, and alerts.
  * [billing.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/billing.py): Checkout handling, unique invoice generation, and transactions.
  * [analytics.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/analytics.py): Aggregates KPI indicators and chart vectors.
  * [reports.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/reports.py): Generates ReportLab PDFs, exports CSVs, and manages database backups/restores.
* **Utilities**:
  * [decorators.py](file:///c:/Users/asus/Music/pestiside%20project/backend/utils/decorators.py): Enforces Admin-only route execution and simplifies audit logging.
  * [pdf_generator.py](file:///c:/Users/asus/Music/pestiside%20project/backend/utils/pdf_generator.py): Configures custom typography styles, brand forest green colors, table grids, and layouts for PDF downloads.

---

### 2. React.js Frontend
* [package.json](file:///c:/Users/asus/Music/pestiside%20project/frontend/package.json): Lists Node.js libraries including Axios, Bootstrap 5, Lucide-React, and Recharts.
* [vite.config.js](file:///c:/Users/asus/Music/pestiside%20project/frontend/vite.config.js): Port configurations.
* [index.html](file:///c:/Users/asus/Music/pestiside%20project/frontend/index.html): HTML page wrapper.
* [index.css](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/index.css): Implements the brand's HSL Green/White color scheme, styling tokens for dark mode, glassmorphism cards, customized tables, print rules for invoices, and responsive sidebar layouts.
* [main.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/main.jsx): Primary bootstrap layer injecting global state contexts.
* [App.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/App.jsx): Routing map containing paths to protected components.
* **Context**:
  * [AuthContext.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/context/AuthContext.jsx): Handles logins, logouts, JWT extraction, and current profile caching.
  * [ThemeContext.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/context/ThemeContext.jsx): Handles switching stylesheet attributes for light and dark modes.
* **Components**:
  * [Layout.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/components/Layout.jsx): Collapsible side drawer with routing links and a top navbar housing live alert notifications and profile dropdowns.
  * [ProtectedRoute.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/components/ProtectedRoute.jsx): Enforces active session guards.
  * [ThemeToggle.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/components/ThemeToggle.jsx): Theme switcher.
  * [StatCard.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/components/StatCard.jsx): Metric indicator widget.
* **Pages**:
  * [Login.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Login.jsx): Form styling with validation.
  * [Dashboard.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Dashboard.jsx): Aggregated area and donut charts alongside critical stock/expiry count indicators.
  * [Products.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Products.jsx): Paginated grid with search and category filters, hosting forms to manage pesticide fields.
  * [Categories.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Categories.jsx): Classifications registry and CRUD.
  * [Suppliers.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Suppliers.jsx): Supplier contact card grids.
  * [Inventory.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Inventory.jsx): Form to record manual Stock In/Out and ledger lists mapping stock warnings.
  * [Billing.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Billing.jsx): POS cart drawer compiling prices, GST, and discounts. Generates a printable receipt sheet on completion.
  * [Sales.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Sales.jsx): Sales ledger showing invoice registries, CSV export options, and PDF report triggers.
  * [Settings.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Settings.jsx): Account profiles settings, audit log trails, database backups, and restore operations.

---

## Verification Results

The backend code has been verified using integration tests:
* File: `backend/test_api.py`
* Command: `python backend/test_api.py`
* Status: **OK (Passed)**

### Authentication & Session Persistence Update
To address the requirement that the application should show the authentication page every time it is opened from scratch (instead of bypassing login and showing the dashboard directly), the following updates were made:
1. **Frontend Context ([AuthContext.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/context/AuthContext.jsx))**: Modified `checkSession` to verify `sessionStorage` first. If no active session data exists in `sessionStorage` (e.g. when opening a new tab, window, or restarting the browser), the user is treated as unauthenticated, bypassing backend auto-login and showing the authentication page. On-page refresh, the session is preserved because `sessionStorage` remains active.
2. **Backend Auth Blueprint ([auth.py](file:///c:/Users/asus/Music/pestiside%20project/backend/routes/auth.py))**: Removed `session.permanent = True` on login, ensuring the Flask session cookie behaves as a temporary browser session cookie which is cleared when the browser is closed.
3. **Integration Tests ([test_api.py](file:///c:/Users/asus/Music/pestiside%20project/backend/test_api.py))**: Updated the integration test suite to align with cookie-based session authentication.

### Modal Layout and Print Button Visibility Update
To fix the issue where the control/action buttons ("Print Receipt" and "Close Window") on the invoice receipt modal were clipped and hidden behind the top navbar:
1. **Billing POS ([Billing.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Billing.jsx))**: Changed the flex overlay container alignment from `align-items-center` to `align-items-start`. This allows the modal to start at the top of the scrollable viewport (with a comfortable margin), keeping the buttons fully visible and clickable regardless of screen size.
2. **Sales Ledger ([Sales.jsx](file:///c:/Users/asus/Music/pestiside%20project/frontend/src/pages/Sales.jsx))**: Applied the identical alignment fix to the invoice preview modal on the Sales & Reports page.

---

## Quick Start Commands

### Backend Server
```bash
.\venv\Scripts\Activate.ps1
python backend/app.py
```
*Port: `http://localhost:5000`*

### Frontend Server
```bash
cd frontend
npm run dev
```
*Port: `http://localhost:5173`*

### Seed Database
```bash
python backend/seed.py
```

### Credentials
* **Admin**: `admin` / `admin123`
* **Staff**: `staff` / `staff123`
