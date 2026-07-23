import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Layers, 
  Truck, 
  Warehouse, 
  FileSpreadsheet, 
  TrendingUp, 
  Settings, 
  LogOut, 
  Menu, 
  Bell, 
  User as UserIcon,
  Users,
  Leaf,
  Upload,
  X,
  CheckCircle,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import api from '../utils/api';

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [alerts, setAlerts] = useState({ low_stock: [], expired: [], upcoming_expiry: [], low_stock_count: 0, expired_count: 0, upcoming_expiry_count: 0 });
  const [showAlertDropdown, setShowAlertDropdown] = useState(false);

  // Bulk Excel/CSV Import States
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [parsedProducts, setParsedProducts] = useState([]);
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  // Toggle sidebar for responsive layouts
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Close sidebar on mobile when changing routes
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 992) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize(); // trigger initial check
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (window.innerWidth < 992) {
      setSidebarOpen(false);
    }
  }, [location]);

  // Fetch low-stock and expiry notifications
  const fetchAlerts = async () => {
    try {
      const res = await api.get('/inventory/alerts');
      setAlerts(res.data);
    } catch (err) {
      console.error('Failed to fetch inventory alerts for notifications dropdown:', err);
    }
  };

  useEffect(() => {
    fetchAlerts();
    // Poll alerts every 5 minutes
    const interval = setInterval(fetchAlerts, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const totalAlertCount = (alerts.low_stock_count || 0) + (alerts.expired_count || 0) + (alerts.upcoming_expiry_count || 0);

  // Resolve navbar header title based on pathname
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard Overview';
    if (path.startsWith('/products')) return 'Product Catalog';
    if (path.startsWith('/categories')) return 'Category Directory';
    if (path.startsWith('/suppliers')) return 'Supplier Directory';
    if (path.startsWith('/inventory')) return 'Inventory Stock Ledger';
    if (path.startsWith('/billing')) return 'POS Billing Terminal';
    if (path.startsWith('/sales')) return 'Sales Registry & Reports';
    if (path.startsWith('/settings')) return 'System Settings & Logs';
    if (path.startsWith('/employees')) return 'Employee Management Panel';
    return 'Shree Hari Portal';
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Excel/CSV import handlers
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImportFile(e.target.files[0]);
      setImportError('');
      setImportSuccess('');
      setParsedProducts([]);
    }
  };

  const handleParseExcel = async () => {
    if (!importFile) {
      setImportError('Please select a valid .csv or .xlsx file first.');
      return;
    }
    
    setImportLoading(true);
    setImportError('');
    setImportSuccess('');
    
    const formData = new FormData();
    formData.append('file', importFile);
    
    try {
      const res = await api.post('/products/parse-excel', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setParsedProducts(res.data.products);
      if (res.data.products.length === 0) {
        setImportError('No products could be parsed from the file.');
      }
    } catch (err) {
      console.error(err);
      setImportError(err.response?.data?.message || 'Failed to parse Excel file.');
    } finally {
      setImportLoading(false);
    }
  };

  const handleCellChange = (index, field, value) => {
    const updated = [...parsedProducts];
    updated[index][field] = value;
    setParsedProducts(updated);
  };

  const handleRemoveRow = (index) => {
    const updated = [...parsedProducts];
    updated.splice(index, 1);
    setParsedProducts(updated);
  };

  const handleBulkImportSubmit = async (e) => {
    e.preventDefault();
    if (parsedProducts.length === 0) return;
    
    setImportLoading(true);
    setImportError('');
    setImportSuccess('');
    
    try {
      const res = await api.post('/products/bulk-import', { products: parsedProducts });
      setImportSuccess(res.data.message);
      setParsedProducts([]);
      setImportFile(null);
      // Wait 1.5 seconds and reload products
      setTimeout(() => {
        setShowImportModal(false);
        setImportSuccess('');
        window.location.href = '/products';
      }, 1500);
    } catch (err) {
      console.error(err);
      setImportError(err.response?.data?.message || 'Failed to import products.');
    } finally {
      setImportLoading(false);
    }
  };

  const hasWritePermission = user?.role === 'Admin' || (user?.role === 'Employee' && user?.can_manage_products);

  return (
    <div className="app-wrapper">
      {/* Sidebar navigation drawer */}
      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div className="sidebar-header">
          <Link to="/" className="sidebar-logo">
            <Leaf size={28} className="text-white" style={{ fill: '#2ecc71' }} />
            <span>Shree Hari <small style={{fontSize: '0.55rem', display: 'block', color: '#a0e2b8'}}>Krishi Seva Kendra</small></span>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`} end>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          
          <NavLink to="/products" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
            <Package size={18} />
            <span>Products</span>
          </NavLink>
          
          <NavLink to="/categories" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
            <Layers size={18} />
            <span>Categories</span>
          </NavLink>
          
          <NavLink to="/suppliers" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
            <Truck size={18} />
            <span>Suppliers</span>
          </NavLink>
          
          <NavLink to="/inventory" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
            <Warehouse size={18} />
            <span>Inventory</span>
          </NavLink>
          
          <NavLink to="/billing" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
            <FileSpreadsheet size={18} />
            <span>Billing POS</span>
          </NavLink>
          
          {user?.role === 'Admin' && (
            <NavLink to="/sales" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
              <TrendingUp size={18} />
              <span>Sales & Reports</span>
            </NavLink>
          )}

          {user?.role === 'Admin' && (
            <NavLink to="/employees" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
              <Users size={18} />
              <span>Manage Employees</span>
            </NavLink>
          )}
          
          {user?.role === 'Admin' && (
            <NavLink to="/settings" className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}>
              <Settings size={18} />
              <span>Settings & Logs</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="d-flex align-items-center justify-content-between">
            <span>Version 1.0.0</span>
            <span className="badge bg-success text-white" style={{textTransform: 'capitalize'}}>{user?.role}</span>
          </div>
        </div>
      </aside>

      {/* Main content framework */}
      <div className={`content-wrapper ${sidebarOpen ? '' : 'collapsed'}`} style={{ paddingLeft: '0' }}>
        <header className="top-navbar">
          <div className="d-flex align-items-center gap-3">
            <button 
              onClick={toggleSidebar} 
              className="btn btn-link p-0 d-flex align-items-center justify-content-center text-dark"
              style={{ color: 'var(--text-main)' }}
            >
              <Menu size={24} style={{ color: 'var(--text-main)' }} />
            </button>
            <h4 className="m-0 page-title" style={{ fontSize: '1.25rem', fontWeight: '700' }}>
              {getPageTitle()}
            </h4>
          </div>

          <div className="d-flex align-items-center gap-3">
            {/* Excel Bulk Import Button (Navbar item, visible to users with write rights) */}
            {hasWritePermission && (
              <button 
                onClick={() => {
                  setImportFile(null);
                  setParsedProducts([]);
                  setImportError('');
                  setImportSuccess('');
                  setShowImportModal(true);
                }}
                className="btn btn-link nav-link p-2 text-decoration-none border-0 d-flex align-items-center justify-content-center text-success"
                title="Bulk Import Products from Excel/CSV"
                style={{ cursor: 'pointer' }}
              >
                <Upload size={20} />
                <span className="d-none d-md-inline ms-1.5 font-weight-bold" style={{ fontSize: '0.8rem' }}>Import Excel</span>
              </button>
            )}

            {/* Notification Bell Dropdown */}
            <div className="position-relative">
              <button 
                onClick={() => setShowAlertDropdown(!showAlertDropdown)}
                className="btn btn-link nav-link p-2 text-decoration-none border-0 position-relative"
                style={{ color: 'var(--text-main)' }}
              >
                <Bell size={20} />
                {totalAlertCount > 0 && (
                  <span className="position-absolute top-0 start-50 translate-middle-y badge rounded-pill bg-danger" style={{fontSize: '0.65rem'}}>
                    {totalAlertCount}
                  </span>
                )}
              </button>

              {showAlertDropdown && (
                <>
                  <div className="position-fixed top-0 start-0 w-100 h-100" style={{ zIndex: 998 }} onClick={() => setShowAlertDropdown(false)}></div>
                  <div className="position-absolute end-0 mt-2 bg-card border rounded shadow-lg p-0" style={{ width: '320px', zIndex: 999, backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <div className="p-3 border-bottom d-flex align-items-center justify-content-between" style={{ borderColor: 'var(--border-color)' }}>
                      <h6 className="m-0 font-weight-bold">Notifications</h6>
                      <span className="badge bg-danger">{totalAlertCount} Urgent</span>
                    </div>
                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      {totalAlertCount === 0 ? (
                        <div className="p-4 text-center text-muted">
                          <small>All systems healthy. No stock alerts!</small>
                        </div>
                      ) : (
                        <>
                          {alerts.low_stock?.map(p => (
                            <div 
                              key={`low-${p.id}`} 
                              className="p-3 border-bottom d-flex align-items-start gap-2 bg-light-danger"
                              style={{ borderColor: 'var(--border-color)', fontSize: '0.85rem', cursor: 'pointer' }}
                              onClick={() => { setShowAlertDropdown(false); navigate('/inventory'); }}
                            >
                              <span className="badge bg-warning text-dark">Low Stock</span>
                              <div>
                                <strong>{p.name}</strong> has only {p.quantity} units remaining.
                              </div>
                            </div>
                          ))}
                          {alerts.expired?.map(p => (
                            <div 
                              key={`exp-${p.id}`} 
                              className="p-3 border-bottom d-flex align-items-start gap-2"
                              style={{ borderColor: 'var(--border-color)', fontSize: '0.85rem', cursor: 'pointer' }}
                              onClick={() => { setShowAlertDropdown(false); navigate('/inventory'); }}
                            >
                              <span className="badge bg-danger text-white">Expired</span>
                              <div>
                                <strong>{p.name}</strong> expired on {p.expiry_date}.
                              </div>
                            </div>
                          ))}
                          {alerts.upcoming_expiry?.map(p => (
                            <div 
                              key={`up-${p.id}`} 
                              className="p-3 border-bottom d-flex align-items-start gap-2"
                              style={{ borderColor: 'var(--border-color)', fontSize: '0.85rem', cursor: 'pointer' }}
                              onClick={() => { setShowAlertDropdown(false); navigate('/inventory'); }}
                            >
                              <span className="badge bg-info text-white">Expiry Warning</span>
                              <div>
                                <strong>{p.name}</strong> expires soon on {p.expiry_date}.
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                    <div className="p-2 border-top text-center" style={{ borderColor: 'var(--border-color)' }}>
                      <Link 
                        to="/inventory" 
                        className="text-success text-decoration-none font-weight-bold" 
                        style={{ fontSize: '0.8rem' }}
                        onClick={() => setShowAlertDropdown(false)}
                      >
                        Manage Inventory Alerts
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Dark Mode Switcher */}
            <ThemeToggle />

            {/* Profile Dropdown */}
            <div className="dropdown border-start ps-3" style={{ borderColor: 'var(--border-color) !important' }}>
              <button 
                className="btn btn-link text-decoration-none dropdown-toggle p-0 d-flex align-items-center gap-2 text-dark"
                style={{ color: 'var(--text-main)' }}
                type="button"
                id="dropdownProfile"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px', fontWeight: '600' }}>
                  {user?.username?.substring(0, 2).toUpperCase()}
                </div>
                <div className="text-start d-none d-md-block">
                  <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)' }}>{user?.username}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }} className="text-capitalize">{user?.role}</div>
                </div>
              </button>
              
              <ul className="dropdown-menu dropdown-menu-end shadow border mt-2" aria-labelledby="dropdownProfile" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                {user?.role === 'Admin' && (
                  <>
                    <li>
                      <Link className="dropdown-item d-flex align-items-center gap-2" to="/settings" style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>
                        <Settings size={16} />
                        <span>System Settings</span>
                      </Link>
                    </li>
                    <li><hr className="dropdown-divider" style={{ borderColor: 'var(--border-color)' }} /></li>
                  </>
                )}
                <li>
                  <button 
                    onClick={handleLogout} 
                    className="dropdown-item d-flex align-items-center gap-2 text-danger" 
                    style={{ fontSize: '0.9rem' }}
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </header>

        {/* Viewport for internal pages */}
        <main className="dashboard-container">
          <Outlet />
        </main>
      </div>

      {/* --- EXCEL/CSV BULK IMPORT MODAL --- */}
      {showImportModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-xl">
            <div className="modal-content border-0 shadow-lg" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderRadius: '12px' }}>
              <div className="modal-header border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold d-flex align-items-center gap-2">
                  <FileSpreadsheet className="text-success" size={20} />
                  <span>Import Products from Excel / CSV</span>
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowImportModal(false)}></button>
              </div>
              <div className="modal-body" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
                
                {importSuccess && (
                  <div className="alert alert-success d-flex align-items-center gap-2 border-0 mb-3" style={{ fontSize: '0.85rem' }}>
                    <CheckCircle size={16} />
                    <span>{importSuccess}</span>
                  </div>
                )}

                {importError && (
                  <div className="alert alert-danger d-flex align-items-center gap-2 border-0 mb-3" style={{ fontSize: '0.85rem' }}>
                    <AlertCircle size={16} />
                    <span>{importError}</span>
                  </div>
                )}

                {parsedProducts.length === 0 ? (
                  // Step 1: Upload File view
                  <div className="text-center py-5 border rounded-3 border-dashed" style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(0,0,0,0.05)' }}>
                    <Upload size={48} className="text-muted mb-3" />
                    <h5 className="font-weight-bold">Select Spreadsheet File</h5>
                    <p className="text-muted mx-auto mb-4" style={{ maxWidth: '400px', fontSize: '0.85rem' }}>
                      Upload a `.csv` or `.xlsx` file containing product inventory records. Headers will be matched automatically!
                    </p>
                    <div className="d-inline-flex flex-column align-items-center gap-2">
                      <input 
                        type="file" 
                        accept=".csv, .xlsx" 
                        className="form-control mb-3" 
                        style={{ maxWidth: '300px' }} 
                        onChange={handleFileChange}
                      />
                      <button 
                        onClick={handleParseExcel}
                        className="btn btn-success px-4" 
                        disabled={importLoading || !importFile}
                      >
                        {importLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            <span>Parsing spreadsheet...</span>
                          </>
                        ) : (
                          <span>Upload &amp; Analyze</span>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  // Step 2: Spreadsheet review grid view
                  <div>
                    <div className="alert alert-info border-0 mb-3" style={{ fontSize: '0.8rem' }}>
                      <strong>Columns mapped successfully!</strong> Please review and adjust the fields below in the editable spreadsheet view before importing. Empty fields will fall back to defaults.
                    </div>
                    <div className="table-responsive" style={{ maxHeight: '400px' }}>
                      <table className="table align-middle table-sm border" style={{ color: 'var(--text-main)', fontSize: '0.8rem' }}>
                        <thead style={{ backgroundColor: 'rgba(0,0,0,0.2)', position: 'sticky', top: 0, zIndex: 5 }}>
                          <tr>
                            <th style={{ width: '40px' }} className="text-center">#</th>
                            <th style={{ minWidth: '150px' }}>Product Name</th>
                            <th style={{ minWidth: '100px' }}>Code (SKU)</th>
                            <th style={{ minWidth: '100px' }}>Brand</th>
                            <th style={{ minWidth: '110px' }}>Category</th>
                            <th style={{ minWidth: '130px' }}>Supplier</th>
                            <th style={{ minWidth: '90px' }}>Price (₹)</th>
                            <th style={{ minWidth: '90px' }}>Quantity</th>
                            <th style={{ minWidth: '110px' }}>Expiry Date</th>
                            <th style={{ width: '50px' }} className="text-center">Delete</th>
                          </tr>
                        </thead>
                        <tbody>
                          {parsedProducts.map((p, idx) => (
                            <tr key={idx}>
                              <td className="text-center text-muted">{idx + 1}</td>
                              <td>
                                <input 
                                  type="text" 
                                  value={p.name} 
                                  onChange={(e) => handleCellChange(idx, 'name', e.target.value)} 
                                  className="form-control form-control-xs" 
                                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem' }}
                                />
                              </td>
                              <td>
                                <input 
                                  type="text" 
                                  value={p.code} 
                                  placeholder="Auto Generated"
                                  onChange={(e) => handleCellChange(idx, 'code', e.target.value)} 
                                  className="form-control form-control-xs" 
                                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem' }}
                                />
                              </td>
                              <td>
                                <input 
                                  type="text" 
                                  value={p.brand} 
                                  onChange={(e) => handleCellChange(idx, 'brand', e.target.value)} 
                                  className="form-control form-control-xs" 
                                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem' }}
                                />
                              </td>
                              <td>
                                <input 
                                  type="text" 
                                  value={p.category_name} 
                                  onChange={(e) => handleCellChange(idx, 'category_name', e.target.value)} 
                                  className="form-control form-control-xs" 
                                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem' }}
                                />
                              </td>
                              <td>
                                <input 
                                  type="text" 
                                  value={p.supplier_name} 
                                  onChange={(e) => handleCellChange(idx, 'supplier_name', e.target.value)} 
                                  className="form-control form-control-xs" 
                                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem' }}
                                />
                              </td>
                              <td>
                                <input 
                                  type="number" 
                                  value={p.price} 
                                  step="0.01"
                                  onChange={(e) => handleCellChange(idx, 'price', e.target.value)} 
                                  className="form-control form-control-xs text-end" 
                                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem' }}
                                />
                              </td>
                              <td>
                                <input 
                                  type="number" 
                                  value={p.quantity} 
                                  onChange={(e) => handleCellChange(idx, 'quantity', e.target.value)} 
                                  className="form-control form-control-xs text-center" 
                                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem' }}
                                />
                              </td>
                              <td>
                                <input 
                                  type="date" 
                                  value={p.expiry_date} 
                                  onChange={(e) => handleCellChange(idx, 'expiry_date', e.target.value)} 
                                  className="form-control form-control-xs" 
                                  style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem' }}
                                />
                              </td>
                              <td className="text-center">
                                <button 
                                  type="button" 
                                  onClick={() => handleRemoveRow(idx)} 
                                  className="btn btn-link text-danger p-0"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
              <div className="modal-footer border-top pt-2" style={{ borderColor: 'var(--border-color)' }}>
                <button 
                  type="button" 
                  className="btn btn-outline-secondary" 
                  onClick={() => setShowImportModal(false)}
                >
                  Cancel
                </button>
                {parsedProducts.length > 0 && (
                  <>
                    <button 
                      type="button" 
                      className="btn btn-outline-danger" 
                      onClick={() => setParsedProducts([])}
                    >
                      Clear File
                    </button>
                    <button 
                      onClick={handleBulkImportSubmit}
                      className="btn btn-success" 
                      disabled={importLoading || parsedProducts.length === 0}
                    >
                      {importLoading ? 'Saving Import...' : `Confirm Import (${parsedProducts.length} Items)`}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
