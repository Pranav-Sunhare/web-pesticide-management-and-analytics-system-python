import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Check, 
  AlertCircle, 
  Printer, 
  Download, 
  Leaf,
  RefreshCw
} from 'lucide-react';
import api from '../utils/api';

const Billing = () => {
  // Database states
  const [products, setProducts] = useState([]);
  
  // Invoice Checkout States
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [discount, setDiscount] = useState(0);
  const taxRate = 18.0; // 18% GST standard

  // Cart States
  const [cart, setCart] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);

  // Post-Checkout receipt view states
  const [completedInvoice, setCompletedInvoice] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  
  // UI States
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/products?limit=100');
      // Only show products in stock in POS dropdown
      setProducts(res.data.products.filter(p => p.quantity > 0));
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to fetch available product inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Cart Calculations
  const calculateCartSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.selling_price * item.quantity), 0);
  };

  const subtotal = calculateCartSubtotal();
  const discountedAmount = Math.max(0, subtotal - discount);
  const taxAmount = parseFloat((discountedAmount * (taxRate / 100)).toFixed(2));
  const grandTotal = parseFloat((discountedAmount + taxAmount).toFixed(2));

  // Add Item to POS Cart
  const handleAddToCart = () => {
    setErrorMessage('');
    
    if (!selectedProductId) {
      setErrorMessage('Please select a pesticide product.');
      return;
    }
    
    const qtyInt = parseInt(selectedQty);
    if (qtyInt <= 0) {
      setErrorMessage('Quantity must be at least 1.');
      return;
    }
    
    const product = products.find(p => p.id === parseInt(selectedProductId));
    if (!product) return;
    
    // Check if quantity exceeds stock
    const existingCartItem = cart.find(item => item.product_id === product.id);
    const existingQty = existingCartItem ? existingCartItem.quantity : 0;
    
    if (product.quantity < existingQty + qtyInt) {
      setErrorMessage(`Insufficient stock. Available: ${product.quantity}, Added in Cart: ${existingQty}`);
      return;
    }
    
    if (existingCartItem) {
      setCart(cart.map(item => 
        item.product_id === product.id 
          ? { ...item, quantity: item.quantity + qtyInt, total_price: (item.quantity + qtyInt) * item.selling_price }
          : item
      ));
    } else {
      setCart([...cart, {
        product_id: product.id,
        name: product.name,
        code: product.code,
        selling_price: product.selling_price,
        quantity: qtyInt,
        total_price: qtyInt * product.selling_price
      }]);
    }
    
    // Reset selection fields
    setSelectedProductId('');
    setSelectedQty(1);
  };

  const handleRemoveFromCart = (prodId) => {
    setCart(cart.filter(item => item.product_id !== prodId));
  };

  const handleUpdateQty = (prodId, delta) => {
    const item = cart.find(i => i.product_id === prodId);
    if (!item) return;
    
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      handleRemoveFromCart(prodId);
      return;
    }
    
    // Validate stock levels
    const product = products.find(p => p.id === prodId);
    if (product && product.quantity < newQty) {
      setErrorMessage(`Insufficient stock. Only ${product.quantity} units available.`);
      return;
    }
    
    setCart(cart.map(i => 
      i.product_id === prodId 
        ? { ...i, quantity: newQty, total_price: newQty * i.selling_price }
        : i
    ));
    setErrorMessage('');
  };

  // Submit checkout
  const handleCheckout = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!customerName.trim()) {
      setErrorMessage('Customer name is required.');
      return;
    }
    
    if (cart.length === 0) {
      setErrorMessage('Checkout cart is empty. Please add items.');
      return;
    }

    const payload = {
      customer_name: customerName,
      customer_phone: customerPhone,
      payment_mode: paymentMode,
      discount: parseFloat(discount) || 0.0,
      tax_rate: taxRate,
      items: cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity
      }))
    };

    try {
      setLoading(true);
      const res = await api.post('/billing/create', payload);
      setCompletedInvoice(res.data.invoice);
      setShowReceipt(true);
      
      // Clear Cart
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setDiscount(0);
      
      // Reload products list to reflect new quantities
      fetchProducts();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to complete POS checkout.');
    } finally {
      setLoading(false);
    }
  };

  // Browser Print Trigger
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fade-in-up">
      {/* Receipts Printable Overlay */}
      {showReceipt && completedInvoice && (
        <div className="printable-receipt-overlay position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex align-items-start justify-content-center px-3" style={{ zIndex: 1060, overflowY: 'auto' }}>
          <div className="my-5 w-100" style={{ maxWidth: '800px' }}>
            {/* Control buttons (Hidden in print) */}
            <div className="d-flex align-items-center justify-content-between bg-dark p-3 rounded-top no-print">
              <span className="text-white font-weight-bold">Checkout Invoice Ready</span>
              <div className="d-flex gap-2">
                <button onClick={handlePrint} className="btn btn-primary d-flex align-items-center gap-1.5">
                  <Printer size={16} />
                  <span>Print Receipt</span>
                </button>
                <button onClick={() => { setShowReceipt(false); setCompletedInvoice(null); }} className="btn btn-secondary">
                  <span>Close Window</span>
                </button>
              </div>
            </div>

            {/* Printable Invoice Container */}
            <div className="printable-invoice-container bg-white text-dark p-4 p-md-5 rounded-bottom" style={{ fontFamily: 'monospace' }}>
              <div className="row mb-4">
                <div className="col-8">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <Leaf size={32} className="text-success fill-success" style={{ fill: '#198754' }} />
                    <h3 className="m-0 font-weight-bold text-success" style={{ letterSpacing: '-0.02em', fontSize: '1.4rem' }}>Shree Hari Krishi Seva Kendra</h3>
                  </div>
                  <address className="m-0 text-muted" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                    Near Bus Stand, Main Market Road,<br />
                    Agro-Input Service Center Zone,<br />
                    Phone: +91-98765-43210 | Email: contact@shreeharikrishi.com
                  </address>
                </div>
                <div className="col-4 text-end">
                  <h4 className="font-weight-bold text-uppercase m-0" style={{ letterSpacing: '0.05em' }}>INVOICE</h4>
                  <div className="mt-2 text-muted" style={{ fontSize: '0.85rem' }}>
                    <div><strong>Invoice #:</strong> {completedInvoice.invoice_number}</div>
                    <div><strong>Date:</strong> {new Date(completedInvoice.date).toLocaleDateString()}</div>
                    <div><strong>Time:</strong> {new Date(completedInvoice.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              </div>

              <hr />

              {/* Customer Information Details */}
              <div className="row my-4">
                <div className="col-6">
                  <h6 className="font-weight-bold text-muted text-uppercase mb-2" style={{ fontSize: '0.75rem' }}>Billed To:</h6>
                  <div style={{ fontSize: '0.9rem' }}>
                    <div className="font-weight-bold">{completedInvoice.customer_name}</div>
                    {completedInvoice.customer_phone && <div className="text-muted">Phone: {completedInvoice.customer_phone}</div>}
                  </div>
                </div>
                <div className="col-6 text-end">
                  <h6 className="font-weight-bold text-muted text-uppercase mb-2" style={{ fontSize: '0.75rem' }}>Payment Info:</h6>
                  <div style={{ fontSize: '0.9rem' }}>
                    <div>Method: <span className="text-uppercase font-weight-bold">{completedInvoice.payment_mode}</span></div>
                    <div className="text-muted">Status: PAID / SETTLED</div>
                  </div>
                </div>
              </div>

              {/* Invoice Product Table */}
              <div className="table-responsive my-4">
                <table className="table align-middle text-dark" style={{ borderCollapse: 'collapse', width: '100%' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #212529', fontSize: '0.85rem' }}>
                      <th style={{ padding: '8px 0' }}>Description</th>
                      <th style={{ padding: '8px 0' }} className="text-center">SKU</th>
                      <th style={{ padding: '8px 0' }} className="text-center">Qty</th>
                      <th style={{ padding: '8px 0' }} className="text-end">Price</th>
                      <th style={{ padding: '8px 0' }} className="text-end">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completedInvoice.items.map(item => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #dee2e6', fontSize: '0.85rem' }}>
                        <td style={{ padding: '10px 0' }}>{item.product_name}</td>
                        <td style={{ padding: '10px 0' }} className="text-center text-muted"><code>{item.product_code}</code></td>
                        <td style={{ padding: '10px 0' }} className="text-center">{item.quantity}</td>
                        <td style={{ padding: '10px 0' }} className="text-end">₹{item.unit_price.toFixed(2)}</td>
                        <td style={{ padding: '10px 0' }} className="text-end">₹{item.total_price.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Checkout Calculation breakdown */}
              <div className="row justify-content-end my-4">
                <div className="col-6 col-md-5">
                  <div className="d-flex align-items-center justify-content-between mb-2" style={{ fontSize: '0.85rem' }}>
                    <span className="text-muted">Subtotal:</span>
                    <span>₹{completedInvoice.subtotal.toFixed(2)}</span>
                  </div>
                  {completedInvoice.discount > 0 && (
                    <div className="d-flex align-items-center justify-content-between mb-2 text-danger" style={{ fontSize: '0.85rem' }}>
                      <span>Discount Coupon:</span>
                      <span>-₹{completedInvoice.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="d-flex align-items-center justify-content-between mb-2" style={{ fontSize: '0.85rem' }}>
                    <span className="text-muted">Tax (GST {completedInvoice.tax_rate}%):</span>
                    <span>₹{completedInvoice.tax_amount.toFixed(2)}</span>
                  </div>
                  <div className="d-flex align-items-center justify-content-between border-top pt-2 mt-2" style={{ fontSize: '1.05rem', fontWeight: 'bold' }}>
                    <span>Total Amount:</span>
                    <span className="text-success">₹{completedInvoice.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <Spacer size={3} />

              {/* Signature Area Section */}
              <div className="row mt-5 pt-4">
                <div className="col-6">
                  <div className="text-center" style={{ width: '200px' }}>
                    <div className="border-bottom mb-2" style={{ height: '50px', borderColor: '#212529 !important' }}></div>
                    <span className="text-muted" style={{ fontSize: '0.8rem' }}>Customer Signature</span>
                  </div>
                </div>
                <div className="col-6 d-flex justify-content-end">
                  <div className="text-center" style={{ width: '200px' }}>
                    <div className="border-bottom mb-2 d-flex align-items-end justify-content-center text-muted" style={{ height: '50px', borderColor: '#212529 !important', fontSize: '0.8rem' }}>
                      Shree Hari Staff
                    </div>
                    <span className="text-muted" style={{ fontSize: '0.8rem' }}>Authorized Signature</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main POS Screen */}
      <div className="row g-4">
        {/* Cart system and Checkout Information */}
        <div className="col-12 col-lg-8">
          <div className="dashboard-card h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>POS Billing Checkout</h5>
                <span className="badge bg-success bg-opacity-10 text-success d-flex align-items-center gap-1">
                  <ShoppingCart size={14} />
                  <span>{cart.length} Items Selected</span>
                </span>
              </div>

              {/* Cart Items list */}
              <div className="table-responsive billing-cart mb-3" style={{ minHeight: '260px' }}>
                <table className="table align-middle mb-0" style={{ color: 'var(--text-main)' }}>
                  <thead className="table-light">
                    <tr style={{ fontSize: '0.8rem' }}>
                      <th>Product Name</th>
                      <th>SKU</th>
                      <th className="text-center">Quantity</th>
                      <th className="text-end">Price</th>
                      <th className="text-end">Total</th>
                      <th className="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted py-5">
                          <ShoppingCart size={40} className="text-muted mb-3 d-block m-auto opacity-50" />
                          <span>POS Cart is empty. Add products from the sidebar panel to generate an invoice.</span>
                        </td>
                      </tr>
                    ) : (
                      cart.map(item => (
                        <tr key={item.product_id} style={{ fontSize: '0.85rem' }}>
                          <td className="font-weight-bold">{item.name}</td>
                          <td><code>{item.code}</code></td>
                          <td className="text-center">
                            <div className="d-inline-flex align-items-center gap-2">
                              <button onClick={() => handleUpdateQty(item.product_id, -1)} className="btn btn-xs btn-outline-secondary p-1 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '22px', height: '22px' }}>
                                <Minus size={12} />
                              </button>
                              <span className="font-weight-bold" style={{ minWidth: '20px' }}>{item.quantity}</span>
                              <button onClick={() => handleUpdateQty(item.product_id, 1)} className="btn btn-xs btn-outline-secondary p-1 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '22px', height: '22px' }}>
                                <Plus size={12} />
                              </button>
                            </div>
                          </td>
                          <td className="text-end">₹{item.selling_price.toFixed(2)}</td>
                          <td className="text-end font-weight-bold">₹{item.total_price.toFixed(2)}</td>
                          <td className="text-center">
                            <button onClick={() => handleRemoveFromCart(item.product_id)} className="btn btn-link text-danger p-0" title="Remove item">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Calculations Banner */}
            <div className="bg-light p-3 rounded border" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
              <div className="row g-3" style={{ fontSize: '0.9rem' }}>
                <div className="col-6 col-md-3">
                  <span className="text-muted d-block">Subtotal:</span>
                  <strong className="fs-5">₹{subtotal.toFixed(2)}</strong>
                </div>
                <div className="col-6 col-md-3">
                  <span className="text-muted d-block">GST ({taxRate}%):</span>
                  <strong className="fs-5">₹{taxAmount.toFixed(2)}</strong>
                </div>
                <div className="col-6 col-md-3">
                  <span className="text-muted d-block">Discount coupon:</span>
                  <strong className="fs-5 text-danger">-₹{parseFloat(discount || 0).toFixed(2)}</strong>
                </div>
                <div className="col-6 col-md-3 border-start" style={{ borderColor: 'var(--border-color) !important' }}>
                  <span className="text-success font-weight-bold d-block">Grand Total:</span>
                  <strong className="fs-4 text-success">₹{grandTotal.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer setup and POS inputs */}
        <div className="col-12 col-lg-4">
          <div className="dashboard-card mb-4">
            <h5 className="mb-3 font-weight-bold" style={{ color: 'var(--text-main)' }}>Add Pesticide Item</h5>
            
            {errorMessage && (
              <div className="alert alert-danger d-flex align-items-center gap-2 border-0 mb-3" style={{ fontSize: '0.85rem' }}>
                <AlertCircle size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="mb-3">
              <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Select In-Stock Product</label>
              <select 
                className="form-select" 
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                <option value="">Select product SKU...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₹{p.selling_price.toFixed(2)}) - Stock: {p.quantity}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Add Quantity</label>
              <input 
                type="number" 
                className="form-control" 
                min="1" 
                value={selectedQty}
                onChange={(e) => setSelectedQty(e.target.value)}
              />
            </div>

            <button onClick={handleAddToCart} className="btn btn-outline-success w-100 py-2 d-flex align-items-center justify-content-center gap-2" style={{ fontWeight: '600' }}>
              <Plus size={16} />
              <span>Add to Invoice</span>
            </button>
          </div>

          {/* Customer Metadata and Checkout Panel */}
          <div className="dashboard-card">
            <h5 className="mb-3 font-weight-bold" style={{ color: 'var(--text-main)' }}>Customer & Checkout Details</h5>
            <form onSubmit={handleCheckout}>
              <div className="mb-3">
                <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Customer Name *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required
                  placeholder="e.g. Farmer Watson"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Customer Phone Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. +1-555-0133"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-12 col-md-6">
                  <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Discount (₹)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    min="0"
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Payment Mode</label>
                  <select 
                    className="form-select text-uppercase font-weight-bold"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="upi">UPI / NetBanking</option>
                    <option value="credit">Credit Book</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-success w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 mt-4" 
                style={{ fontWeight: '700', backgroundColor: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}
                disabled={loading}
              >
                <Check size={18} />
                <span>Process Checkout</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// Simple Spacer helper
const Spacer = ({ size }) => <div className={`my-${size}`}></div>;

export default Billing;
