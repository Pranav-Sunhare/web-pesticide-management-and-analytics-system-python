import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, AlertCircle, Download } from 'lucide-react';
import api from '../utils/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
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

  const openAddModal = () => {
    setModalMode('add');
    setName('');
    setDescription('');
    setErrorMessage('');
    setShowModal(true);
  };

  const openEditModal = (cat) => {
    setModalMode('edit');
    setSelectedCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setErrorMessage('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Category name is required.');
      return;
    }

    try {
      setLoading(true);
      if (modalMode === 'add') {
        await api.post('/categories', { name, description });
        showToast('success', `Category "${name}" created.`);
      } else {
        await api.put(`/categories/${selectedCategory.id}`, { name, description });
        showToast('success', `Category "${name}" updated.`);
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Error processing request.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, catName) => {
    if (!window.confirm(`WARNING: Deleting category "${catName}" will permanently delete all associated products in the inventory. Are you sure you want to proceed?`)) {
      return;
    }

    try {
      await api.delete(`/categories/${id}`);
      showToast('success', `Category "${catName}" and products deleted.`);
      fetchCategories();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete category.');
    }
  };

  const handleExportCategoryProducts = async (catId, catName) => {
    try {
      const token = sessionStorage.getItem('agro_token');
      const response = await api.get(`/reports/export/products?category_id=${catId}`, {
        responseType: 'blob',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const cleanCatName = catName.toLowerCase().replace(/\s+/g, '_');
      link.setAttribute('download', `products_${cleanCatName}_list.csv`);
      document.body.appendChild(link);
      link.click();
      
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to download category products Excel sheet.');
    }
  };

  return (
    <div className="fade-in-up">
      {successMessage && (
        <div className="alert alert-success position-fixed top-0 start-50 translate-middle-x mt-3 shadow-lg" style={{ zIndex: 1060 }}>
          {successMessage}
        </div>
      )}

      {/* Action Header Panel */}
      <div className="dashboard-card mb-4">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div>
            <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Chemical Categories</h5>
            <p className="text-muted m-0" style={{ fontSize: '0.8rem' }}>Group pesticide products based on use cases (Insecticides, Herbicides, Fungicides, etc.)</p>
          </div>
          <button onClick={openAddModal} className="btn btn-success d-flex align-items-center gap-2" style={{ backgroundColor: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}>
            <Plus size={18} />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* Categories Grid List */}
      <div className="row">
        {loading && categories.length === 0 ? (
          <div className="col-12 text-center py-5">
            <div className="spinner-border text-success" role="status"></div>
          </div>
        ) : categories.length === 0 ? (
          <div className="col-12 text-center py-5 text-muted">
            No categories registered yet.
          </div>
        ) : (
          categories.map(cat => (
            <div key={cat.id} className="col-12 col-md-6 col-lg-4 mb-4">
              <div className="dashboard-card h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-start justify-content-between">
                    <h5 className="font-weight-bold text-success text-truncate mb-2" style={{ maxWidth: '180px' }}>{cat.name}</h5>
                    <span className="badge bg-success bg-opacity-10 text-success">{cat.products_count} Products</span>
                  </div>
                  <p className="text-muted mt-2" style={{ fontSize: '0.85rem', minHeight: '40px' }}>
                    {cat.description || 'No description provided.'}
                  </p>
                </div>
                
                <div className="d-flex align-items-center justify-content-between border-top pt-3 mt-3" style={{ borderColor: 'var(--border-color)' }}>
                  <button 
                    onClick={() => handleExportCategoryProducts(cat.id, cat.name)} 
                    className="btn btn-sm btn-outline-success px-2.5 py-1 d-flex align-items-center gap-1.5"
                    title="Export products belonging to this category to Excel sheet"
                    disabled={cat.products_count === 0}
                  >
                    <Download size={13} />
                    <span style={{ fontSize: '0.75rem', fontWeight: '500' }}>Export Excel</span>
                  </button>
                  <div className="d-flex align-items-center gap-2">
                    <button onClick={() => openEditModal(cat)} className="btn btn-sm btn-outline-primary px-2.5 py-1">
                      <Edit size={13} className="me-1" />
                      <span>Edit</span>
                    </button>
                    <button onClick={() => handleDelete(cat.id, cat.name)} className="btn btn-sm btn-outline-danger px-2.5 py-1">
                      <Trash2 size={13} className="me-1" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- ADD / EDIT CATEGORY MODAL --- */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
              <div className="modal-header border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold">{modalMode === 'add' ? 'Add Pesticide Category' : 'Edit Category'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {errorMessage && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 border-0" style={{ fontSize: '0.85rem' }}>
                      <AlertCircle size={16} />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Category Name *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      required 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      placeholder="e.g. Fungicides"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label font-weight-bold" style={{ fontSize: '0.85rem' }}>Description</label>
                    <textarea 
                      className="form-control" 
                      rows="4" 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe what chemical targets this category covers..."
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer border-top" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success" disabled={loading}>
                    {modalMode === 'add' ? 'Create' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
