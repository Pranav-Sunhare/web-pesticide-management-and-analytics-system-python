import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Minus, 
  History, 
  AlertTriangle, 
  CheckCircle, 
  Trash, 
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  Skull
} from 'lucide-react';
import api from '../utils/api';

const Inventory = () => {
  // Lists data states
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState({ low_stock: [], expired: [], upcoming_expiry: [] });
  
  // Transaction Form States
  const [selectedProductId, setSelectedProductId] = useState('');
  const [txType, setTxType] = useState('stock_in'); // 'stock_in' or 'stock_out'
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState('');
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch products, transactions & alerts
  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, txRes, alertRes] = await Promise.all([
        api.get('/products?limit=100'), // Get enough products for dropdown selection
        api.get('/inventory/transactions'),
        api.get('/inventory/alerts')
      ]);
      setProducts(prodRes.data.products);
      setTransactions(txRes.data);
      setAlerts(alertRes.data);
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to reload inventory states.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (type, msg) => {
    if (type === 'success') {
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(''), 4000);
    } else {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(''), 4000);
    }
  };

  const handleTransactionSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!selectedProductId) {
      setErrorMessage('Please select a pesticide product.');
      return;
    }
    
    if (qty <= 0) {
      setErrorMessage('Transaction quantity must be greater than 0.');
      return;
    }

    const payload = {
      product_id: parseInt(selectedProductId),
      type: txType,
      quantity: parseInt(qty),
      reason
    };

    try {
      setLoading(true);
      const res = await api.post('/inventory/transaction', payload);
      showToast('success', res.data.message);
      
      // Reset form fields
      setSelectedProductId('');
      setQty(1);
      setReason('');
      
      // Reload datasets
      fetchData();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Error processing transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in-up">
      {successMessage && (
        <div className="alert alert-success position-fixed top-0 start-50 translate-middle-x mt-3 shadow-lg" style={{ zIndex: 1060 }}>
          {successMessage}
        </div>
      )}

      {/* Overview Status Alerts Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="dashboard-card border-danger bg-opacity-10 h-100" style={{ borderLeftWidth: '5px' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted d-block" style={{ fontSize: '0.85rem' }}>Expired Batches</span>
                <h3 className="m-0 font-weight-bold text-danger mt-1">{alerts.expired_count}</h3>
              </div>
              <div className="rounded-circle p-2 bg-danger bg-opacity-10 text-danger">
                <Skull size={20} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="dashboard-card border-warning bg-opacity-10 h-100" style={{ borderLeftWidth: '5px' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted d-block" style={{ fontSize: '0.85rem' }}>Low Stock Items</span>
                <h3 className="m-0 font-weight-bold text-warning mt-1">{alerts.low_stock_count}</h3>
              </div>
              <div className="rounded-circle p-2 bg-warning bg-opacity-10 text-warning">
                <AlertTriangle size={20} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="dashboard-card border-info bg-opacity-10 h-100" style={{ borderLeftWidth: '5px' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted d-block" style={{ fontSize: '0.85rem' }}>Expiring &lt; 90 Days</span>
                <h3 className="m-0 font-weight-bold text-info mt-1">{alerts.upcoming_expiry_count}</h3>
              </div>
              <div className="rounded-circle p-2 bg-info bg-opacity-10 text-info">
                <Activity size={20} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Stock Transaction Adjustment Form */}
        <div className="col-12 col-lg-4">
          <div className="dashboard-card h-100">
            <h5 className="mb-3 font-weight-bold" style={{ color: 'var(--text-main)' }}>Stock Adjustment Form</h5>
            <p className="text-muted" style={{ fontSize: '0.8rem' }}>Modify stock levels manually to record incoming shipments or stock disposals.</p>
            
            {errorMessage && (
              <div className="alert alert-danger d-flex align-items-center gap-2 border-0" style={{ fontSize: '0.85rem' }}>
                <AlertTriangle size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleTransactionSubmit}>
              <div className="mb-3">
                <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Select Pesticide SKU *</label>
                <select 
                  className="form-select" 
                  value={selectedProductId} 
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  required
                >
                  <option value="">Choose product...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code}) - Stock: {p.quantity}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Adjustment Type *</label>
                <div className="d-flex gap-3">
                  <div className="flex-fill">
                    <input 
                      type="radio" 
                      className="btn-check" 
                      name="txType" 
                      id="txIn" 
                      checked={txType === 'stock_in'} 
                      onChange={() => setTxType('stock_in')}
                    />
                    <label className="btn btn-outline-success w-100 d-flex align-items-center justify-content-center gap-1 py-2" htmlFor="txIn">
                      <Plus size={16} />
                      <span>Stock In</span>
                    </label>
                  </div>
                  <div className="flex-fill">
                    <input 
                      type="radio" 
                      className="btn-check" 
                      name="txType" 
                      id="txOut" 
                      checked={txType === 'stock_out'} 
                      onChange={() => setTxType('stock_out')}
                    />
                    <label className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-1 py-2" htmlFor="txOut">
                      <Minus size={16} />
                      <span>Stock Out</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Quantity *</label>
                <input 
                  type="number" 
                  className="form-control" 
                  min="1" 
                  value={qty} 
                  onChange={(e) => setQty(e.target.value)} 
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Description / Reason</label>
                <textarea 
                  className="form-control" 
                  rows="3" 
                  placeholder="e.g. Received new shipment, Disposed damaged container"
                  value={reason} 
                  onChange={(e) => setReason(e.target.value)}
                ></textarea>
              </div>

              <button 
                type="submit" 
                className={`btn btn-${txType === 'stock_in' ? 'success' : 'danger'} w-100 py-2`}
                style={{ fontWeight: '600' }}
                disabled={loading}
              >
                <span>Commit Stock Change</span>
              </button>
            </form>
          </div>
        </div>

        {/* Transaction History Logs */}
        <div className="col-12 col-lg-8">
          <div className="dashboard-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
              <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Stock Transaction Ledger</h5>
              <div className="d-flex align-items-center gap-2">
                <History size={16} className="text-muted" />
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Recent Activity Logs</span>
              </div>
            </div>

            <div className="table-responsive" style={{ maxHeight: '460px', overflowY: 'auto' }}>
              <table className="table align-middle" style={{ color: 'var(--text-main)' }}>
                <thead>
                  <tr style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <th>Date</th>
                    <th>Product</th>
                    <th>Adjustment</th>
                    <th className="text-center">Quantity</th>
                    <th>Reason</th>
                    <th>Logged By</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">No stock transaction history recorded.</td>
                    </tr>
                  ) : (
                    transactions.map(tx => (
                      <tr key={tx.id} style={{ fontSize: '0.85rem' }}>
                        <td className="text-muted">{new Date(tx.date).toLocaleDateString()}</td>
                        <td>
                          <div className="font-weight-bold">{tx.product_name}</div>
                          <small className="text-muted">{tx.product_code}</small>
                        </td>
                        <td>
                          {tx.type === 'stock_in' ? (
                            <span className="badge bg-success bg-opacity-10 text-success d-inline-flex align-items-center gap-1">
                              <ArrowDownLeft size={12} />
                              <span>Stock In</span>
                            </span>
                          ) : (
                            <span className="badge bg-danger bg-opacity-10 text-danger d-inline-flex align-items-center gap-1">
                              <ArrowUpRight size={12} />
                              <span>Stock Out</span>
                            </span>
                          )}
                        </td>
                        <td className="text-center font-weight-bold">{tx.quantity}</td>
                        <td className="text-muted" style={{ fontSize: '0.8rem' }}>{tx.reason || 'N/A'}</td>
                        <td>{tx.username}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Low Stock & Expiry Critical Alerts Sections */}
      <div className="row g-4 mt-1">
        {/* Low Stock Panel */}
        <div className="col-12 col-lg-6">
          <div className="dashboard-card border-warning" style={{ borderTopWidth: '4px' }}>
            <h5 className="font-weight-bold text-warning mb-3">Low Stock Warnings</h5>
            <div className="table-responsive" style={{ maxHeight: '250px', overflowY: 'auto' }}>
              <table className="table align-middle" style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>
                <thead>
                  <tr className="text-muted" style={{ fontSize: '0.75rem' }}>
                    <th>Code</th>
                    <th>Product</th>
                    <th className="text-center">Current Qty</th>
                    <th>Supplier</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.low_stock.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">All stocks healthy! No warnings.</td>
                    </tr>
                  ) : (
                    alerts.low_stock.map(p => (
                      <tr key={`alert-low-${p.id}`}>
                        <td><code>{p.code}</code></td>
                        <td className="font-weight-bold">{p.name}</td>
                        <td className="text-center text-danger font-weight-bold">{p.quantity} Units</td>
                        <td>{p.supplier_name}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Expiry Warning Panel */}
        <div className="col-12 col-lg-6">
          <div className="dashboard-card border-danger" style={{ borderTopWidth: '4px' }}>
            <h5 className="font-weight-bold text-danger mb-3">Expiry Warning Panel</h5>
            <div className="table-responsive" style={{ maxHeight: '250px', overflowY: 'auto' }}>
              <table className="table align-middle" style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>
                <thead>
                  <tr className="text-muted" style={{ fontSize: '0.75rem' }}>
                    <th>Code</th>
                    <th>Product</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.expired.length === 0 && alerts.upcoming_expiry.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">No expired or expiring products found.</td>
                    </tr>
                  ) : (
                    <>
                      {alerts.expired.map(p => (
                        <tr key={`alert-exp-${p.id}`} className="table-danger-light">
                          <td><code>{p.code}</code></td>
                          <td className="font-weight-bold">{p.name}</td>
                          <td className="text-danger font-weight-bold">{new Date(p.expiry_date).toLocaleDateString()}</td>
                          <td><span className="badge bg-danger">Expired</span></td>
                        </tr>
                      ))}
                      {alerts.upcoming_expiry.map(p => (
                        <tr key={`alert-up-${p.id}`} className="table-warning-light">
                          <td><code>{p.code}</code></td>
                          <td className="font-weight-bold">{p.name}</td>
                          <td className="text-warning font-weight-bold">{new Date(p.expiry_date).toLocaleDateString()}</td>
                          <td><span className="badge bg-warning text-dark">Expiring soon</span></td>
                        </tr>
                      ))}
                    </>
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

export default Inventory;
