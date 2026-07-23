import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Search, 
  Printer, 
  X,
  FileSpreadsheet, 
  Calendar, 
  Eye,
  AlertCircle,
  Leaf
} from 'lucide-react';
import api from '../utils/api';

const Sales = () => {
  // Data States
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // UI States
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch Invoices
  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchQuery,
        start_date: startDate,
        end_date: endDate
      };
      const res = await api.get('/billing/history', { params });
      setInvoices(res.data);
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to load transaction history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [startDate, endDate]);

  const handleFilterSearch = (e) => {
    e.preventDefault();
    fetchInvoices();
  };

  const openReceiptModal = (inv) => {
    setSelectedInvoice(inv);
    setShowReceiptModal(true);
  };

  // PDF Report Downloader Trigger
  const downloadPdfReport = (type) => {
    const token = sessionStorage.getItem('agro_token');
    // Using direct window location redirect or fetching blob
    // Blob fetch is more secure since it passes the auth token interceptor!
    api.get(`/reports/pdf/${type}`, { responseType: 'blob' })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${type}_report_${new Date().toISOString().slice(0,10)}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      })
      .catch((error) => {
        console.error('PDF generation failed:', error);
        alert('Failed to generate PDF report. Check server logs.');
      });
  };

  // CSV Export Trigger
  const exportCsv = (type) => {
    api.get(`/reports/export/${type}`, { responseType: 'blob' })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${type}_data_export_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      })
      .catch((error) => {
        console.error('CSV export failed:', error);
        alert('Failed to export data.');
      });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fade-in-up">
      {/* Receipts Preview Modal Overlay */}
      {showReceiptModal && selectedInvoice && (
        <div className="printable-receipt-overlay position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex align-items-start justify-content-center px-3" style={{ zIndex: 1060, overflowY: 'auto' }}>
          <div className="my-5 w-100" style={{ maxWidth: '800px' }}>
            <div className="d-flex align-items-center justify-content-between bg-dark p-3 rounded-top no-print">
              <span className="text-white font-weight-bold">Invoice Details Preview</span>
              <div className="d-flex gap-2">
                <button onClick={handlePrint} className="btn btn-primary d-flex align-items-center gap-1.5">
                  <Printer size={16} />
                  <span>Print Receipt</span>
                </button>
                <button onClick={() => { setShowReceiptModal(false); setSelectedInvoice(null); }} className="btn btn-secondary">
                  <span>Close</span>
                </button>
              </div>
            </div>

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
                  <h4 className="font-weight-bold text-uppercase m-0">INVOICE</h4>
                  <div className="mt-2 text-muted" style={{ fontSize: '0.85rem' }}>
                    <div><strong>Invoice #:</strong> {selectedInvoice.invoice_number}</div>
                    <div><strong>Date:</strong> {new Date(selectedInvoice.date).toLocaleDateString()}</div>
                    <div><strong>Time:</strong> {new Date(selectedInvoice.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              </div>

              <hr />

              <div className="row my-4">
                <div className="col-6">
                  <h6 className="font-weight-bold text-muted text-uppercase mb-2" style={{ fontSize: '0.75rem' }}>Billed To:</h6>
                  <div style={{ fontSize: '0.9rem' }}>
                    <div className="font-weight-bold">{selectedInvoice.customer_name}</div>
                    {selectedInvoice.customer_phone && <div className="text-muted">Phone: {selectedInvoice.customer_phone}</div>}
                  </div>
                </div>
                <div className="col-6 text-end">
                  <h6 className="font-weight-bold text-muted text-uppercase mb-2" style={{ fontSize: '0.75rem' }}>Payment Info:</h6>
                  <div style={{ fontSize: '0.9rem' }}>
                    <div>Method: <span className="text-uppercase font-weight-bold">{selectedInvoice.payment_mode}</span></div>
                    <div className="text-muted">Handler: {selectedInvoice.username}</div>
                  </div>
                </div>
              </div>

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
                    {selectedInvoice.items.map(item => (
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

              <div className="row justify-content-end my-4">
                <div className="col-6 col-md-5">
                  <div className="d-flex align-items-center justify-content-between mb-2" style={{ fontSize: '0.85rem' }}>
                    <span className="text-muted">Subtotal:</span>
                    <span>₹{selectedInvoice.subtotal.toFixed(2)}</span>
                  </div>
                  {selectedInvoice.discount > 0 && (
                    <div className="d-flex align-items-center justify-content-between mb-2 text-danger" style={{ fontSize: '0.85rem' }}>
                      <span>Discount Coupon:</span>
                      <span>-₹{selectedInvoice.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="d-flex align-items-center justify-content-between mb-2" style={{ fontSize: '0.85rem' }}>
                    <span className="text-muted">Tax (GST {selectedInvoice.tax_rate}%):</span>
                    <span>₹{selectedInvoice.tax_amount.toFixed(2)}</span>
                  </div>
                  <div className="d-flex align-items-center justify-content-between border-top pt-2 mt-2" style={{ fontSize: '1.05rem', fontWeight: 'bold' }}>
                    <span>Total Paid:</span>
                    <span className="text-success">₹{selectedInvoice.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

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
                    <span className="text-muted" style={{ fontSize: '0.8rem' }}>Staff Signature</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Reports Download Registry Panel */}
      <div className="dashboard-card mb-4 no-print">
        <h5 className="font-weight-bold mb-3" style={{ color: 'var(--text-main)' }}>System PDF Reports Generator</h5>
        <p className="text-muted" style={{ fontSize: '0.85rem' }}>Compile aggregate registries into customized, printable ReportLab PDF files.</p>
        
        <div className="row g-3 mt-1">
          {/* Products List Report */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className="p-3 border rounded h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
              <div>
                <h6 className="font-weight-bold text-success m-0">Product Inventory Report</h6>
                <small className="text-muted d-block mt-1">Export full pesticide catalogs containing SKUs, brand divisions, available levels, and base pricing.</small>
              </div>
              <button onClick={() => downloadPdfReport('products')} className="btn btn-outline-success btn-sm w-100 mt-3 d-flex align-items-center justify-content-center gap-1.5">
                <Download size={14} />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>

          {/* Stock Alerts Report */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className="p-3 border rounded h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
              <div>
                <h6 className="font-weight-bold text-warning m-0">Inventory Stock Alerts</h6>
                <small className="text-muted d-block mt-1">Highlight low-stock pesticide items that have dipped below safety limits and require restocking.</small>
              </div>
              <button onClick={() => downloadPdfReport('inventory')} className="btn btn-outline-warning btn-sm w-100 mt-3 d-flex align-items-center justify-content-center gap-1.5">
                <Download size={14} />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>

          {/* Expiry Alert Report */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className="p-3 border rounded h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
              <div>
                <h6 className="font-weight-bold text-danger m-0">Chemical Expiry Report</h6>
                <small className="text-muted d-block mt-1">Review expired batches or stock expiring within 90 days. Critical for safety compliance audits.</small>
              </div>
              <button onClick={() => downloadPdfReport('expiry')} className="btn btn-outline-danger btn-sm w-100 mt-3 d-flex align-items-center justify-content-center gap-1.5">
                <Download size={14} />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>

          {/* Sales History Report */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className="p-3 border rounded h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
              <div>
                <h6 className="font-weight-bold text-primary m-0">Invoices Sales Registry</h6>
                <small className="text-muted d-block mt-1">Generate a comprehensive summary of all POS invoices, subtotal totals, tax rates, and grand total volume.</small>
              </div>
              <button onClick={() => downloadPdfReport('sales')} className="btn btn-outline-primary btn-sm w-100 mt-3 d-flex align-items-center justify-content-center gap-1.5">
                <Download size={14} />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>

          {/* Supplier Registry */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className="p-3 border rounded h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
              <div>
                <h6 className="font-weight-bold text-info m-0">Supplier Contacts Directory</h6>
                <small className="text-muted d-block mt-1">Export full contact registry details of supplying companies, emails, phone lines, and total SKU bindings.</small>
              </div>
              <button onClick={() => downloadPdfReport('suppliers')} className="btn btn-outline-info btn-sm w-100 mt-3 d-flex align-items-center justify-content-center gap-1.5">
                <Download size={14} />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>

          {/* Category Sales Split */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className="p-3 border rounded h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
              <div>
                <h6 className="font-weight-bold text-secondary m-0">Category Sales Revenue Report</h6>
                <small className="text-muted d-block mt-1">Extract financial insights of crop categories. Highlight total volumes sold and revenues generated.</small>
              </div>
              <button onClick={() => downloadPdfReport('revenue')} className="btn btn-outline-secondary btn-sm w-100 mt-3 d-flex align-items-center justify-content-center gap-1.5">
                <Download size={14} />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 no-print">
        {/* Spreadsheet Export Panel */}
        <div className="col-12 col-lg-4">
          <div className="dashboard-card h-100">
            <h5 className="font-weight-bold mb-3" style={{ color: 'var(--text-main)' }}>CSV Data Exports</h5>
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>Extract tabular data directly to Excel-friendly CSV files.</p>
            
            <div className="d-flex flex-column gap-3 mt-4">
              <button onClick={() => exportCsv('products')} className="btn btn-outline-success d-flex align-items-center justify-content-center gap-2 py-2">
                <FileSpreadsheet size={16} />
                <span>Export Product Catalog (CSV)</span>
              </button>

              <button onClick={() => exportCsv('sales')} className="btn btn-outline-success d-flex align-items-center justify-content-center gap-2 py-2">
                <FileSpreadsheet size={16} />
                <span>Export Sales Invoices (CSV)</span>
              </button>

              <button onClick={() => exportCsv('inventory')} className="btn btn-outline-success d-flex align-items-center justify-content-center gap-2 py-2">
                <FileSpreadsheet size={16} />
                <span>Export Inventory History (CSV)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Invoice Sales Registry */}
        <div className="col-12 col-lg-8">
          <div className="dashboard-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
              <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>POS Invoice History</h5>
              <div className="d-flex align-items-center gap-2">
                <Calendar size={16} className="text-muted" />
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Invoices Ledger</span>
              </div>
            </div>

            {/* Filter controls */}
            <form onSubmit={handleFilterSearch} className="row g-2 mb-3">
              <div className="col-12 col-md-5">
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-end-0">
                    <Search size={14} className="text-muted" />
                  </span>
                  <input 
                    type="text" 
                    className="form-control border-start-0 ps-0" 
                    placeholder="Search by customer, invoice no, phone..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-6 col-md-3">
                <input 
                  type="date" 
                  className="form-control" 
                  title="Start Date" 
                  value={startDate} 
                  onChange={(e) => setStartDate(e.target.value)} 
                />
              </div>
              <div className="col-6 col-md-3">
                <input 
                  type="date" 
                  className="form-control" 
                  title="End Date" 
                  value={endDate} 
                  onChange={(e) => setEndDate(e.target.value)} 
                />
              </div>
              <div className="col-auto">
                <button type="submit" className="btn btn-success" style={{ backgroundColor: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}>
                  Search
                </button>
              </div>
            </form>

            {/* Invoice list table */}
            <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
              <table className="table align-middle" style={{ color: 'var(--text-main)' }}>
                <thead>
                  <tr style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <th>Invoice No</th>
                    <th>Date</th>
                    <th>Customer Name</th>
                    <th className="text-end">Discount</th>
                    <th className="text-end">Total Amount</th>
                    <th>Mode</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4">
                        <div className="spinner-border text-success spinner-border-sm" role="status"></div>
                      </td>
                    </tr>
                  ) : invoices.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-muted">No sales invoices found matching dates.</td>
                    </tr>
                  ) : (
                    invoices.map(inv => (
                      <tr key={inv.id} style={{ fontSize: '0.85rem' }}>
                        <td className="font-weight-bold text-success">{inv.invoice_number}</td>
                        <td className="text-muted">{new Date(inv.date).toLocaleDateString()}</td>
                        <td className="font-weight-bold">{inv.customer_name}</td>
                        <td className="text-end text-danger">₹{inv.discount.toFixed(2)}</td>
                        <td className="text-end font-weight-bold text-success">₹{inv.total_amount.toFixed(2)}</td>
                        <td><span className="badge bg-light text-dark border text-uppercase" style={{fontSize: '0.7rem'}}>{inv.payment_mode}</span></td>
                        <td className="text-center">
                          <button onClick={() => openReceiptModal(inv)} className="btn btn-sm btn-outline-success px-2 py-1 d-inline-flex align-items-center gap-1">
                            <Eye size={12} />
                            <span>Preview</span>
                          </button>
                        </td>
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

// Simple Spacer helper
const Spacer = ({ size }) => <div className={`my-${size}`}></div>;

export default Sales;
