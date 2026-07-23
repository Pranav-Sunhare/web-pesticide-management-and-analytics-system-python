import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Phone, Mail, MapPin, User, AlertCircle } from 'lucide-react';
import api from '../utils/api';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/suppliers');
      setSuppliers(res.data);
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to load supplier registries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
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
    setContactName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setErrorMessage('');
    setShowModal(true);
  };

  const openEditModal = (sup) => {
    setModalMode('edit');
    setSelectedSupplier(sup);
    setName(sup.name);
    setContactName(sup.contact_name);
    setPhone(sup.phone);
    setEmail(sup.email);
    setAddress(sup.address);
    setErrorMessage('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Supplier company name is required.');
      return;
    }

    const payload = { 
      name, 
      contact_name: contactName, 
      phone, 
      email, 
      address 
    };

    try {
      setLoading(true);
      if (modalMode === 'add') {
        await api.post('/suppliers', payload);
        showToast('success', `Supplier "${name}" registered successfully.`);
      } else {
        await api.put(`/suppliers/${selectedSupplier.id}`, payload);
        showToast('success', `Supplier "${name}" updated.`);
      }
      setShowModal(false);
      fetchSuppliers();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Error processing supplier request.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, supName) => {
    if (!window.confirm(`Are you sure you want to delete supplier "${supName}"?`)) {
      return;
    }

    try {
      await api.delete(`/suppliers/${id}`);
      showToast('success', `Supplier "${supName}" deleted.`);
      fetchSuppliers();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete supplier.');
    }
  };

  return (
    <div className="fade-in-up">
      {successMessage && (
        <div className="alert alert-success position-fixed top-0 start-50 translate-middle-x mt-3 shadow-lg" style={{ zIndex: 1060 }}>
          {successMessage}
        </div>
      )}

      {/* Main Header Banner */}
      <div className="dashboard-card mb-4">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div>
            <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Supplier Registry</h5>
            <p className="text-muted m-0" style={{ fontSize: '0.8rem' }}>Manage contact cards and active accounts of pesticide suppliers</p>
          </div>
          <button onClick={openAddModal} className="btn btn-success d-flex align-items-center gap-2" style={{ backgroundColor: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}>
            <Plus size={18} />
            <span>Add Supplier</span>
          </button>
        </div>
      </div>

      {/* Suppliers Grid cards */}
      <div className="row">
        {loading && suppliers.length === 0 ? (
          <div className="col-12 text-center py-5">
            <div className="spinner-border text-success" role="status"></div>
          </div>
        ) : suppliers.length === 0 ? (
          <div className="col-12 text-center py-5 text-muted">
            No suppliers registered yet.
          </div>
        ) : (
          suppliers.map(sup => (
            <div key={sup.id} className="col-12 col-md-6 col-lg-4 mb-4">
              <div className="dashboard-card h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-start justify-content-between border-bottom pb-2 mb-3" style={{ borderColor: 'var(--border-color)' }}>
                    <h5 className="font-weight-bold text-success text-truncate m-0" style={{ maxWidth: '170px' }}>{sup.name}</h5>
                    <span className="badge bg-success bg-opacity-10 text-success">{sup.products_count} SKUs</span>
                  </div>
                  
                  <div className="d-flex flex-column gap-2" style={{ fontSize: '0.85rem' }}>
                    <div className="d-flex align-items-center gap-2 text-muted">
                      <User size={14} className="text-success" />
                      <span>{sup.contact_name || 'No contact person'}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2 text-muted">
                      <Phone size={14} className="text-success" />
                      <span>{sup.phone || 'No phone number'}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2 text-muted text-truncate">
                      <Mail size={14} className="text-success" />
                      <span>{sup.email || 'No email registered'}</span>
                    </div>
                    <div className="d-flex align-items-start gap-2 text-muted">
                      <MapPin size={14} className="text-success mt-0.5" />
                      <span className="text-wrap">{sup.address || 'No address provided'}</span>
                    </div>
                  </div>
                </div>
                
                <div className="d-flex align-items-center justify-content-end gap-2 border-top pt-3 mt-4" style={{ borderColor: 'var(--border-color)' }}>
                  <button onClick={() => openEditModal(sup)} className="btn btn-sm btn-outline-primary px-3 py-1">
                    <Edit size={14} className="me-1" />
                    <span>Edit</span>
                  </button>
                  <button onClick={() => handleDelete(sup.id, sup.name)} className="btn btn-sm btn-outline-danger px-3 py-1">
                    <Trash2 size={14} className="me-1" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- ADD / EDIT SUPPLIER MODAL --- */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', maxHeight: '90vh' }}>
              <div className="modal-header border-bottom py-2" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold" style={{ fontSize: '1.05rem' }}>{modalMode === 'add' ? 'Register Supplier' : 'Update Supplier Registry'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div className="modal-body py-2" style={{ overflowY: 'auto' }}>
                  {errorMessage && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 border-0 py-1.5 mb-2" style={{ fontSize: '0.8rem' }}>
                      <AlertCircle size={14} />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Row 1: Company, Contact Name, and Phone */}
                  <div className="row g-2 mb-2">
                    <div className="col-12 col-md-4">
                      <label className="form-label font-weight-bold mb-1" style={{ fontSize: '0.8rem' }}>Company Name *</label>
                      <input 
                        type="text" 
                        className="form-control form-control-sm" 
                        required 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        placeholder="e.g. GreenAgro Ltd"
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label className="form-label font-weight-bold mb-1" style={{ fontSize: '0.8rem' }}>Contact Representative</label>
                      <input 
                        type="text" 
                        className="form-control form-control-sm" 
                        value={contactName} 
                        onChange={(e) => setContactName(e.target.value)} 
                        placeholder="e.g. John Smith"
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label className="form-label font-weight-bold mb-1" style={{ fontSize: '0.8rem' }}>Phone Number</label>
                      <input 
                        type="text" 
                        className="form-control form-control-sm" 
                        value={phone} 
                        onChange={(e) => setPhone(e.target.value)} 
                        placeholder="+91-98765-43210"
                      />
                    </div>
                  </div>

                  {/* Row 2: Email and Address */}
                  <div className="row g-2">
                    <div className="col-12 col-md-4">
                      <label className="form-label font-weight-bold mb-1" style={{ fontSize: '0.8rem' }}>Email Address</label>
                      <input 
                        type="email" 
                        className="form-control form-control-sm" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        placeholder="contact@greenagro.com"
                      />
                    </div>

                    <div className="col-12 col-md-8">
                      <label className="form-label font-weight-bold mb-1" style={{ fontSize: '0.8rem' }}>Office Address</label>
                      <input 
                        type="text" 
                        className="form-control form-control-sm" 
                        value={address} 
                        onChange={(e) => setAddress(e.target.value)} 
                        placeholder="Enter full physical address..."
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top py-1.5" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-secondary btn-sm py-1" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success btn-sm px-3 py-1" disabled={loading}>
                    {modalMode === 'add' ? 'Save Supplier' : 'Save Changes'}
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

export default Suppliers;
