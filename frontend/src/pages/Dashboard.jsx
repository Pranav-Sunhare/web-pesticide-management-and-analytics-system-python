import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  DollarSign, 
  Package, 
  AlertTriangle, 
  Skull, 
  ShoppingCart, 
  ChevronRight,
  Trash2,
  Warehouse,
  FileSpreadsheet
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import api from '../utils/api';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  
  // States for Admin
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  
  // States for Employee
  const [alerts, setAlerts] = useState(null);
  const [totalProducts, setTotalProducts] = useState(0);

  // General States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Clear dashboard statistics and sales view (admin only)
  const handleClearDatabase = async () => {
    if (!window.confirm("WARNING: This will reset the dashboard metrics (Revenue and Charts) to zero. Your sales invoices (bills review) and product inventory will NOT be deleted from the database. Are you sure you want to proceed?")) {
      return;
    }
    
    const confirmInput = window.prompt("Type 'RESET' to confirm resetting dashboard views:");
    if (confirmInput !== 'RESET') {
      alert("Action cancelled. Confirmation text did not match.");
      return;
    }
    
    try {
      setLoading(true);
      const res = await api.post('/reports/clear-db');
      alert(res.data.message || 'Dashboard reset successfully!');
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to reset dashboard data.');
      setLoading(false);
    }
  };

  // Fetch data depending on user role
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        if (isAdmin()) {
          const [statsRes, chartsRes] = await Promise.all([
            api.get('/analytics/dashboard'),
            api.get('/analytics/charts')
          ]);
          setStats(statsRes.data);
          setCharts(chartsRes.data);
        } else {
          // Employee dashboard metrics
          const [alertsRes, productsRes] = await Promise.all([
            api.get('/inventory/alerts'),
            api.get('/products?limit=1')
          ]);
          setAlerts(alertsRes.data);
          setTotalProducts(productsRes.data.total);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load dashboard metrics. Check server connection.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-success mb-3" role="status" style={{width: '3rem', height: '3rem'}}></div>
        <span className="text-muted">Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger p-4 shadow-sm rounded-3">
        <h5 className="alert-heading font-weight-bold">Dashboard Error</h5>
        <p className="mb-0">{error}</p>
      </div>
    );
  }

  // --- RENDER EMPLOYEE DASHBOARD ---
  if (!isAdmin()) {
    return (
      <div className="fade-in-up">
        {/* Dashboard Header Banner */}
        <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
          <div>
            <h4 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Employee Portal</h4>
            <p className="text-muted m-0" style={{ fontSize: '0.85rem' }}>Welcome back, <strong className="text-success">{user?.username}</strong></p>
          </div>
          <span className="badge bg-success px-3 py-2 text-white" style={{ fontSize: '0.8rem', fontWeight: '600' }}>
            Store Operator Access
          </span>
        </div>

        {/* Overview stats cards */}
        <div className="row g-4 mb-4">
          <div className="col-12 col-md-4">
            <div className="dashboard-card border-info h-100 d-flex flex-column justify-content-between" style={{ borderLeft: '5px solid #0dcaf0' }}>
              <div className="d-flex align-items-center gap-3">
                <div className="bg-info bg-opacity-10 text-info p-3 rounded-circle">
                  <Package size={24} />
                </div>
                <div>
                  <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Total Products</h5>
                  <p className="text-muted m-0" style={{ fontSize: '0.75rem' }}>Catalog unique pesticides</p>
                </div>
              </div>
              <div className="d-flex align-items-baseline justify-content-between mt-3">
                <h2 className="display-6 font-weight-bold text-info m-0">{totalProducts}</h2>
                <Link to="/products" className="btn btn-outline-info btn-sm">
                  View Catalog
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="dashboard-card border-warning h-100 d-flex flex-column justify-content-between" style={{ borderLeft: '5px solid #ffc107' }}>
              <div className="d-flex align-items-center gap-3">
                <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-circle">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Low Stock Items</h5>
                  <p className="text-muted m-0" style={{ fontSize: '0.75rem' }}>SKUs below safety point</p>
                </div>
              </div>
              <div className="d-flex align-items-baseline justify-content-between mt-3">
                <h2 className="display-6 font-weight-bold text-warning m-0">{alerts?.low_stock_count || 0}</h2>
                <Link to="/inventory" className="btn btn-outline-warning btn-sm">
                  View Stock
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="dashboard-card border-danger h-100 d-flex flex-column justify-content-between" style={{ borderLeft: '5px solid #dc3545' }}>
              <div className="d-flex align-items-center gap-3">
                <div className="bg-danger bg-opacity-10 text-danger p-3 rounded-circle">
                  <Skull size={24} />
                </div>
                <div>
                  <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Expired Products</h5>
                  <p className="text-muted m-0" style={{ fontSize: '0.75rem' }}>Chemicals past safety lifecycle</p>
                </div>
              </div>
              <div className="d-flex align-items-baseline justify-content-between mt-3">
                <h2 className="display-6 font-weight-bold text-danger m-0">{alerts?.expired_count || 0}</h2>
                <Link to="/inventory" className="btn btn-outline-danger btn-sm">
                  View Expired
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Action Navigation Grid */}
        <h5 className="font-weight-bold mb-3 mt-5" style={{ color: 'var(--text-main)' }}>Quick Terminals</h5>
        <div className="row g-4">
          <div className="col-12 col-md-4">
            <div 
              onClick={() => navigate('/billing')}
              className="dashboard-card text-center p-4 hover-shadow" 
              style={{ cursor: 'pointer', transition: 'all 0.3s ease', border: '1px solid var(--border-color)' }}
            >
              <div className="bg-success bg-opacity-10 text-success d-inline-flex p-3 rounded-circle mb-3">
                <FileSpreadsheet size={32} />
              </div>
              <h5 className="font-weight-bold" style={{ color: 'var(--text-main)' }}>POS Billing Terminal</h5>
              <p className="text-muted" style={{ fontSize: '0.8rem' }}>Check out clients and create sales invoices.</p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div 
              onClick={() => navigate('/products')}
              className="dashboard-card text-center p-4 hover-shadow" 
              style={{ cursor: 'pointer', transition: 'all 0.3s ease', border: '1px solid var(--border-color)' }}
            >
              <div className="bg-primary bg-opacity-10 text-primary d-inline-flex p-3 rounded-circle mb-3">
                <Package size={32} />
              </div>
              <h5 className="font-weight-bold" style={{ color: 'var(--text-main)' }}>Product Catalog</h5>
              <p className="text-muted" style={{ fontSize: '0.8rem' }}>Search products, prices, and manufacturer batches.</p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div 
              onClick={() => navigate('/inventory')}
              className="dashboard-card text-center p-4 hover-shadow" 
              style={{ cursor: 'pointer', transition: 'all 0.3s ease', border: '1px solid var(--border-color)' }}
            >
              <div className="bg-info bg-opacity-10 text-info d-inline-flex p-3 rounded-circle mb-3">
                <Warehouse size={32} />
              </div>
              <h5 className="font-weight-bold" style={{ color: 'var(--text-main)' }}>Inventory Ledger</h5>
              <p className="text-muted" style={{ fontSize: '0.8rem' }}>Manage stock levels and track batch expiration dates.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER ADMIN DASHBOARD ---
  const COLORS = ['#dc3545', '#ffc107', '#2ecc71']; // Out of Stock, Low Stock, Healthy Stock

  return (
    <div className="fade-in-up">
      {/* Dashboard Header Banner */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
        <div>
          <h4 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Analytics Dashboard</h4>
          <p className="text-muted m-0" style={{ fontSize: '0.85rem' }}>Welcome back, <strong className="text-success">{user?.username}</strong></p>
        </div>
        <button 
          onClick={handleClearDatabase} 
          className="btn btn-outline-danger d-flex align-items-center gap-2"
          disabled={loading}
          style={{ fontWeight: '600' }}
        >
          <Trash2 size={16} />
          <span>Reset Dashboard Data</span>
        </button>
      </div>

      {/* Overview stats cards */}
      <div className="row">
        <StatCard 
          title="Total Revenue" 
          value={`₹${stats?.total_revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={DollarSign} 
          color="success"
          description="Cumulative sales invoice revenue"
        />
        <StatCard 
          title="Total Products" 
          value={stats?.total_products}
          icon={Package} 
          color="info"
          description="Unique pesticide SKU products"
        />
        <StatCard 
          title="Sales Volume" 
          value={stats?.total_sales_count}
          icon={ShoppingCart} 
          color="primary"
          description="Total client checkouts completed"
        />
      </div>

      <div className="row">
        {/* Critical Alerts widgets */}
        <div className="col-12 col-md-6 mb-4">
          <div className="dashboard-card border-danger h-100 d-flex flex-column justify-content-between" style={{ borderLeftWidth: '5px' }}>
            <div className="d-flex align-items-center gap-3 mb-2">
              <div className="bg-danger bg-opacity-10 text-danger p-3 rounded-circle">
                <Skull size={24} />
              </div>
              <div>
                <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Expired Products</h5>
                <p className="text-muted m-0" style={{ fontSize: '0.8rem' }}>Chemicals past safety lifecycle</p>
              </div>
            </div>
            <div className="d-flex align-items-baseline justify-content-between mt-3">
              <h2 className="display-5 font-weight-bold text-danger m-0">{stats?.expired_count}</h2>
              <Link to="/inventory" className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1">
                <span>View Expired</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 mb-4">
          <div className="dashboard-card border-warning h-100 d-flex flex-column justify-content-between" style={{ borderLeftWidth: '5px' }}>
            <div className="d-flex align-items-center gap-3 mb-2">
              <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-circle">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Low Stock Products</h5>
                <p className="text-muted m-0" style={{ fontSize: '0.8rem' }}>SKUs below re-order safety point</p>
              </div>
            </div>
            <div className="d-flex align-items-baseline justify-content-between mt-3">
              <h2 className="display-5 font-weight-bold text-warning m-0">{stats?.low_stock_count}</h2>
              <Link to="/inventory" className="btn btn-outline-warning btn-sm d-flex align-items-center gap-1">
                <span>Restock Now</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main charts analytics */}
      <div className="row mb-4">
        {/* Monthly Revenue Trend Area Chart */}
        <div className="col-12 col-lg-8 mb-4 mb-lg-0">
          <div className="dashboard-card h-100">
            <h5 className="mb-4 font-weight-bold" style={{ color: 'var(--text-main)' }}>Monthly Sales Trend ({new Date().getFullYear()})</h5>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer>
                <AreaChart
                  data={charts?.monthly_sales || []}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e5631" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#1e5631" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" style={{fontSize: '0.8rem'}} />
                  <YAxis stroke="var(--text-muted)" style={{fontSize: '0.8rem'}} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--bg-card)', 
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-main)',
                      borderRadius: '8px'
                    }} 
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#1e5631" fillOpacity={1} fill="url(#colorRevenue)" name="Revenue (₹)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Stock status donut pie chart */}
        <div className="col-12 col-lg-4">
          <div className="dashboard-card h-100">
            <h5 className="mb-4 font-weight-bold" style={{ color: 'var(--text-main)' }}>Stock Status Breakdown</h5>
            <div style={{ width: '100%', height: '240px' }} className="d-flex align-items-center justify-content-center">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={charts?.stock_status || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="status"
                  >
                    {(charts?.stock_status || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: 'var(--bg-card)', 
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-main)',
                      borderRadius: '8px'
                    }} 
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" style={{fontSize: '0.8rem'}} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Recent Invoices list */}
        <div className="col-12 col-lg-6 mb-4">
          <div className="dashboard-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Recent Invoices</h5>
              <Link to="/sales" className="text-success text-decoration-none font-weight-bold" style={{ fontSize: '0.85rem' }}>
                View All Invoices
              </Link>
            </div>
            
            <div className="table-responsive">
              <table className="table align-middle" style={{ color: 'var(--text-main)' }}>
                <thead>
                  <tr style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <th>Invoice No</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th className="text-end">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_invoices.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">No checkout logs recorded yet.</td>
                    </tr>
                  ) : (
                    stats?.recent_invoices.map(inv => (
                      <tr key={inv.id} style={{ fontSize: '0.85rem' }}>
                        <td className="font-weight-bold text-success">{inv.invoice_number}</td>
                        <td>{inv.customer_name}</td>
                        <td className="text-muted">{new Date(inv.date).toLocaleDateString()}</td>
                        <td className="text-end font-weight-bold">₹{inv.total_amount.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Inventory Transactions logs */}
        <div className="col-12 col-lg-6 mb-4">
          <div className="dashboard-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Recent Stock Activity</h5>
              <Link to="/inventory" className="text-success text-decoration-none font-weight-bold" style={{ fontSize: '0.85rem' }}>
                View Full Activity Log
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table align-middle" style={{ color: 'var(--text-main)' }}>
                <thead>
                  <tr style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <th>Pesticide SKU</th>
                    <th>Type</th>
                    <th className="text-center">Qty</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_transactions.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">No stock changes logged.</td>
                    </tr>
                  ) : (
                    stats?.recent_transactions.map(tx => (
                      <tr key={tx.id} style={{ fontSize: '0.85rem' }}>
                        <td className="font-weight-bold">{tx.product_name}</td>
                        <td>
                          <span className={`badge bg-${tx.type === 'stock_in' ? 'success' : 'danger'}`}>
                            {tx.type === 'stock_in' ? 'Stock In' : 'Stock Out'}
                          </span>
                        </td>
                        <td className="text-center font-weight-bold">{tx.quantity}</td>
                        <td className="text-muted text-truncate" style={{ maxWidth: '140px' }}>{tx.reason}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
