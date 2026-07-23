import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Info,
  AlertCircle
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Products = () => {
  const { user } = useAuth();
  
  // Data States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  
  // Table/Filter States
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [expiredFilter, setExpiredFilter] = useState(false);
  
  // Pagination States
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const limit = 10;
  
  // Modal/Form States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Form Fields State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category_id: '',
    supplier_id: '',
    brand: '',
    quantity: 0,
    unit_price: 0,
    purchase_price: 0,
    selling_price: 0,
    manufacturing_date: '',
    expiry_date: '',
    description: ''
  });

  // Fetch initial parameters
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catsRes, supsRes] = await Promise.all([
          api.get('/categories'),
          api.get('/suppliers')
        ]);
        setCategories(catsRes.data);
        setSuppliers(supsRes.data);
      } catch (err) {
        console.error('Failed to load categories/suppliers:', err);
      }
    };
    fetchMetadata();
  }, []);

  // Fetch Products with filters & pagination
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search,
        category_id: categoryFilter,
        supplier_id: supplierFilter,
        low_stock: lowStockFilter ? 'true' : 'false',
        expired: expiredFilter ? 'true' : 'false'
      };
      
      const res = await api.get('/products', { params });
      setProducts(res.data.products);
      setTotalPages(res.data.pages);
      setTotalProducts(res.data.total);
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to retrieve products. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, categoryFilter, supplierFilter, lowStockFilter, expiredFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  // Toast Timer Helpers
  const showToast = (type, msg) => {
    if (type === 'success') {
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(''), 4000);
    } else {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(''), 4000);
    }
  };

  // Open forms helper
  const openAddModal = () => {
    setFormData({
      name: '',
      code: '',
      category_id: categories[0]?.id || '',
      supplier_id: suppliers[0]?.id || '',
      brand: '',
      quantity: 0,
      unit_price: 0,
      purchase_price: 0,
      selling_price: 0,
      manufacturing_date: '',
      expiry_date: '',
      description: ''
    });
    setErrorMessage('');
    setShowAddModal(true);
  };

  const openEditModal = (prod) => {
    setSelectedProduct(prod);
    setFormData({
      name: prod.name,
      code: prod.code,
      category_id: prod.category_id,
      supplier_id: prod.supplier_id,
      brand: prod.brand,
      quantity: prod.quantity,
      unit_price: prod.unit_price,
      purchase_price: prod.purchase_price,
      selling_price: prod.selling_price,
      manufacturing_date: prod.manufacturing_date || '',
      expiry_date: prod.expiry_date || '',
      description: prod.description || ''
    });
    setErrorMessage('');
    setShowEditModal(true);
  };

  const openViewModal = (prod) => {
    setSelectedProduct(prod);
    setShowViewModal(true);
  };

  // Form Submissions
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.post('/products', formData);
      setShowAddModal(false);
      showToast('success', `Product "${formData.name}" added successfully.`);
      fetchProducts();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Error creating product.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.put(`/products/${selectedProduct.id}`, formData);
      setShowEditModal(false);
      showToast('success', `Product "${formData.name}" updated successfully.`);
      fetchProducts();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Error updating product.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) return;
    
    try {
      await api.delete(`/products/${id}`);
      showToast('success', `Product "${name}" deleted.`);
      fetchProducts();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="fade-in-up">
      {/* Toast Alert Popups */}
      {successMessage && (
        <div className="alert alert-success position-fixed top-0 start-50 translate-middle-x mt-3 shadow-lg" style={{ zIndex: 1060 }}>
          {successMessage}
        </div>
      )}

      {/* Main Filter & Action Banner */}
      <div className="dashboard-card mb-4">
        <div className="row g-3 align-items-center justify-content-between">
          <div className="col-12 col-lg-8">
            <form onSubmit={handleSearchSubmit} className="row g-2">
              <div className="col-12 col-md-5">
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-end-0">
                    <Search size={16} className="text-muted" />
                  </span>
                  <input 
                    type="text" 
                    className="form-control border-start-0 ps-0" 
                    placeholder="Search by name, code, brand..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-6 col-md-3">
                <select 
                  className="form-select" 
                  value={categoryFilter} 
                  onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                >
                  <option value="">All Categories</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-6 col-md-3">
                <select 
                  className="form-select" 
                  value={supplierFilter} 
                  onChange={(e) => { setSupplierFilter(e.target.value); setPage(1); }}
                >
                  <option value="">All Suppliers</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="col-auto">
                <button type="submit" className="btn btn-success px-4" style={{ backgroundColor: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}>
                  Search
                </button>
              </div>
            </form>
          </div>

          <div className="col-12 col-lg-auto text-lg-end">
            <button onClick={openAddModal} className="btn btn-success d-flex align-items-center gap-2 m-auto" style={{ backgroundColor: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}>
              <Plus size={18} />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Stock status fast toggles */}
        <div className="d-flex align-items-center gap-3 mt-3 flex-wrap">
          <span className="text-muted" style={{ fontSize: '0.85rem', fontWeight: '500' }}>Filter status:</span>
          <div className="form-check form-switch m-0">
            <input 
              className="form-check-input" 
              type="checkbox" 
              role="switch" 
              id="switchLowStock"
              checked={lowStockFilter}
              onChange={() => { setLowStockFilter(!lowStockFilter); setPage(1); }}
            />
            <label className="form-check-label text-warning font-weight-bold" htmlFor="switchLowStock" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
              Low Stock Alerts
            </label>
          </div>
          <div className="form-check form-switch m-0">
            <input 
              className="form-check-input" 
              type="checkbox" 
              role="switch" 
              id="switchExpired"
              checked={expiredFilter}
              onChange={() => { setExpiredFilter(!expiredFilter); setPage(1); }}
            />
            <label className="form-check-label text-danger font-weight-bold" htmlFor="switchExpired" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
              Expired Chemicals
            </label>
          </div>
        </div>
      </div>

      {/* Products Registry Grid Table */}
      <div className="custom-table-container">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Product Name</th>
                <th>Brand</th>
                <th>Category</th>
                <th className="text-center">Stock</th>
                <th className="text-end">Price (₹)</th>
                <th>Expiry Date</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-5">
                    <div className="spinner-border text-success" role="status"></div>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    No products matched search query/filter criteria.
                  </td>
                </tr>
              ) : (
                products.map(p => (
                  <tr key={p.id} className={p.is_expired ? 'table-danger-light' : p.is_low_stock ? 'table-warning-light' : ''}>
                    <td className="font-weight-bold text-muted">{p.code}</td>
                    <td className="font-weight-bold" style={{ color: 'var(--text-main)' }}>{p.name}</td>
                    <td>{p.brand}</td>
                    <td><span className="badge bg-light text-dark border">{p.category_name}</span></td>
                    <td className="text-center font-weight-bold">
                      <span className={`badge bg-${p.quantity === 0 ? 'danger' : p.is_low_stock ? 'warning text-dark' : 'success'}`}>
                        {p.quantity} Units
                      </span>
                    </td>
                    <td className="text-end font-weight-bold">₹{p.selling_price.toFixed(2)}</td>
                    <td>
                      <span className={p.is_expired ? 'text-danger font-weight-bold' : ''}>
                        {p.expiry_date ? new Date(p.expiry_date).toLocaleDateString() : 'N/A'}
                      </span>
                      {p.is_expired && <span className="badge bg-danger ms-1" style={{ fontSize: '0.65rem' }}>Expired</span>}
                    </td>
                    <td className="text-center">
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <button onClick={() => openViewModal(p)} className="btn btn-sm btn-outline-info p-1.5" title="View details">
                          <Eye size={15} />
                        </button>
                        <button onClick={() => openEditModal(p)} className="btn btn-sm btn-outline-primary p-1.5" title="Edit details">
                          <Edit size={15} />
                        </button>
                        <button onClick={() => handleDeleteProduct(p.id, p.name)} className="btn btn-sm btn-outline-danger p-1.5" title="Delete product">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls Footer */}
        {totalPages > 1 && (
          <div className="d-flex align-items-center justify-content-between p-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
            <span className="text-muted" style={{ fontSize: '0.85rem' }}>
              Showing Page {page} of {totalPages} ({totalProducts} total products)
            </span>
            <div className="d-flex align-items-center gap-2">
              <button 
                className="btn btn-light btn-sm border d-flex align-items-center justify-content-center" 
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                className="btn btn-light btn-sm border d-flex align-items-center justify-content-center" 
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* --- ADD PRODUCT MODAL --- */}
      {showAddModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
              <div className="modal-header border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold">Register New Pesticide SKU</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)} style={{ filter: 'var(--text-main) === "#f8f9fa" ? "invert(1)" : "none"' }}></button>
              </div>
              <form onSubmit={handleAddSubmit}>
                <div className="modal-body" style={{ maxHeight: 'calc(100vh - 210px)', overflowY: 'auto' }}>
                  {errorMessage && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 border-0" style={{ fontSize: '0.85rem' }}>
                      <AlertCircle size={16} />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Product Name *</label>
                      <input type="text" name="name" className="form-control" required value={formData.name} onChange={handleInputChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Product Code / SKU *</label>
                      <input type="text" name="code" className="form-control" required placeholder="e.g. PEST-099" value={formData.code} onChange={handleInputChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Category *</label>
                      <select name="category_id" className="form-select" required value={formData.category_id} onChange={handleInputChange}>
                        <option value="">Select Category</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Supplier *</label>
                      <select name="supplier_id" className="form-select" required value={formData.supplier_id} onChange={handleInputChange}>
                        <option value="">Select Supplier</option>
                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Brand Name</label>
                      <input type="text" name="brand" className="form-control" value={formData.brand} onChange={handleInputChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Starting Quantity</label>
                      <input type="number" name="quantity" className="form-control" value={formData.quantity} onChange={handleInputChange} min="0" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Purchase Price (₹)</label>
                      <input type="number" name="purchase_price" step="0.01" className="form-control" value={formData.purchase_price} onChange={handleInputChange} min="0" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Selling Price (₹)</label>
                      <input type="number" name="selling_price" step="0.01" className="form-control" value={formData.selling_price} onChange={handleInputChange} min="0" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Manufacturing Date</label>
                      <input type="date" name="manufacturing_date" className="form-control" value={formData.manufacturing_date} onChange={handleInputChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Expiry Date</label>
                      <input type="date" name="expiry_date" className="form-control" value={formData.expiry_date} onChange={handleInputChange} />
                    </div>
                    <div className="col-12">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Product Description</label>
                      <textarea name="description" className="form-control" rows="3" value={formData.description} onChange={handleInputChange}></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success" disabled={loading}>Save Product</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT PRODUCT MODAL --- */}
      {showEditModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
              <div className="modal-header border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold">Edit Product: {selectedProduct?.name}</h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <form onSubmit={handleEditSubmit}>
                <div className="modal-body" style={{ maxHeight: 'calc(100vh - 210px)', overflowY: 'auto' }}>
                  {errorMessage && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 border-0" style={{ fontSize: '0.85rem' }}>
                      <AlertCircle size={16} />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Product Name *</label>
                      <input type="text" name="name" className="form-control" required value={formData.name} onChange={handleInputChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Product Code / SKU *</label>
                      <input type="text" name="code" className="form-control" required value={formData.code} onChange={handleInputChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Category *</label>
                      <select name="category_id" className="form-select" required value={formData.category_id} onChange={handleInputChange}>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Supplier *</label>
                      <select name="supplier_id" className="form-select" required value={formData.supplier_id} onChange={handleInputChange}>
                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Brand Name</label>
                      <input type="text" name="brand" className="form-control" value={formData.brand} onChange={handleInputChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Quantity</label>
                      <input type="number" name="quantity" className="form-control" value={formData.quantity} onChange={handleInputChange} min="0" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Purchase Price (₹)</label>
                      <input type="number" name="purchase_price" step="0.01" className="form-control" value={formData.purchase_price} onChange={handleInputChange} min="0" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Selling Price (₹)</label>
                      <input type="number" name="selling_price" step="0.01" className="form-control" value={formData.selling_price} onChange={handleInputChange} min="0" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Manufacturing Date</label>
                      <input type="date" name="manufacturing_date" className="form-control" value={formData.manufacturing_date} onChange={handleInputChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Expiry Date</label>
                      <input type="date" name="expiry_date" className="form-control" value={formData.expiry_date} onChange={handleInputChange} />
                    </div>
                    <div className="col-12">
                      <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Product Description</label>
                      <textarea name="description" className="form-control" rows="3" value={formData.description} onChange={handleInputChange}></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success" disabled={loading}>Update Changes</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* --- VIEW PRODUCT DETAILS MODAL --- */}
      {showViewModal && selectedProduct && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-md modal-dialog-centered">
            <div className="modal-content" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
              <div className="modal-header border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold">Product Specifications</h5>
                <button type="button" className="btn-close" onClick={() => setShowViewModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="text-center mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                  <h4 className="font-weight-bold m-0 text-success">{selectedProduct.name}</h4>
                  <span className="badge bg-secondary mt-1">{selectedProduct.code}</span>
                </div>

                <div className="row g-3" style={{ fontSize: '0.9rem' }}>
                  <div className="col-6">
                    <strong className="text-muted d-block">Category</strong>
                    <span>{selectedProduct.category_name}</span>
                  </div>
                  <div className="col-6">
                    <strong className="text-muted d-block">Supplier</strong>
                    <span>{selectedProduct.supplier_name}</span>
                  </div>
                  <div className="col-6">
                    <strong className="text-muted d-block">Brand</strong>
                    <span>{selectedProduct.brand || 'N/A'}</span>
                  </div>
                  <div className="col-6">
                    <strong className="text-muted d-block">Current Stock</strong>
                    <span className={`badge bg-${selectedProduct.quantity === 0 ? 'danger' : selectedProduct.is_low_stock ? 'warning text-dark' : 'success'}`}>
                      {selectedProduct.quantity} Units
                    </span>
                  </div>
                  <div className="col-6">
                    <strong className="text-muted d-block">Purchase Price</strong>
                    <span>₹{selectedProduct.purchase_price.toFixed(2)}</span>
                  </div>
                  <div className="col-6">
                    <strong className="text-muted d-block">Selling Price</strong>
                    <span className="font-weight-bold text-success">₹{selectedProduct.selling_price.toFixed(2)}</span>
                  </div>
                  <div className="col-6">
                    <strong className="text-muted d-block">Manufacturing Date</strong>
                    <span>{selectedProduct.manufacturing_date ? new Date(selectedProduct.manufacturing_date).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="col-6">
                    <strong className="text-muted d-block">Expiry Date</strong>
                    <span className={selectedProduct.is_expired ? 'text-danger font-weight-bold' : ''}>
                      {selectedProduct.expiry_date ? new Date(selectedProduct.expiry_date).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <div className="col-12">
                    <strong className="text-muted d-block">Description</strong>
                    <p className="m-0 text-muted" style={{ fontSize: '0.85rem' }}>{selectedProduct.description || 'No description provided.'}</p>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-top" style={{ borderColor: 'var(--border-color)' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowViewModal(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
