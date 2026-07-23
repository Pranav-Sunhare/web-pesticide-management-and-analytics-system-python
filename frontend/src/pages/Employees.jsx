import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Key, 
  UserCheck, 
  UserX,
  Mail,
  User as UserIcon,
  Lock,
  HelpCircle,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const QUESTIONS_LIST = [
  "What is your pet's name?",
  "What is your primary store location?",
  "In which city were you born?",
  "What was your first school name?",
  "What is your mother's maiden name?"
];

const Employees = () => {
  const { user } = useAuth();
  
  // Data State
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals & Action Forms States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  
  // Form values
  const [targetEmployee, setTargetEmployee] = useState(null);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Employee');
  const [isActive, setIsActive] = useState(true);
  const [canManageProducts, setCanManageProducts] = useState(true);
  const [securityQuestion, setSecurityQuestion] = useState(QUESTIONS_LIST[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/employees');
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load employee list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Open modals
  const handleOpenAdd = () => {
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('Employee');
    setCanManageProducts(true);
    setSecurityQuestion(QUESTIONS_LIST[0]);
    setSecurityAnswer('');
    setError('');
    setSuccess('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (emp) => {
    setTargetEmployee(emp);
    setUsername(emp.username);
    setEmail(emp.email);
    setRole(emp.role);
    setIsActive(emp.is_active);
    setCanManageProducts(emp.can_manage_products);
    setError('');
    setSuccess('');
    setShowEditModal(true);
  };

  const handleOpenPassword = (emp) => {
    setTargetEmployee(emp);
    setPassword('');
    setSecurityQuestion(emp.security_question || QUESTIONS_LIST[0]);
    setSecurityAnswer('');
    setError('');
    setSuccess('');
    setShowPasswordModal(true);
  };

  // Add Employee submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!securityAnswer.trim()) {
      setError('Please provide a security question answer.');
      return;
    }

    setFormLoading(true);
    try {
      const res = await api.post('/auth/employees', {
        username: username.trim(),
        email: email.trim(),
        password: password,
        role: role,
        security_question: securityQuestion,
        security_answer: securityAnswer.trim()
      });
      
      // If employee and we need to set permissions
      if (role === 'Employee' && !canManageProducts) {
        await api.put(`/auth/employees/${res.data.user.id}`, {
          can_manage_products: false
        });
      }

      setSuccess(`Employee "${username}" created successfully.`);
      setShowAddModal(false);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee.');
    } finally {
      setFormLoading(false);
    }
  };

  // Edit Employee submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setFormLoading(true);

    const payload = {
      username: username.trim(),
      email: email.trim(),
      role: role,
      is_active: isActive,
      can_manage_products: canManageProducts
    };

    try {
      await api.put(`/auth/employees/${targetEmployee.id}`, payload);

      setSuccess(`Employee details updated successfully.`);
      setShowEditModal(false);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update employee details.');
    } finally {
      setFormLoading(false);
    }
  };

  // Reset password submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setFormLoading(true);

    if (password && password.length < 6) {
      setError('Password must be at least 6 characters.');
      setFormLoading(false);
      return;
    }

    const payload = {};
    if (password) payload.password = password;
    if (securityQuestion) payload.security_question = securityQuestion;
    if (securityAnswer.trim()) payload.security_answer = securityAnswer.trim();

    if (Object.keys(payload).length === 0) {
      setError('Please provide at least one credential field to update.');
      setFormLoading(false);
      return;
    }

    try {
      await api.post(`/auth/employees/${targetEmployee.id}/reset-password`, payload);

      setSuccess(`Credentials for "${targetEmployee.username}" updated successfully.`);
      setShowPasswordModal(false);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update credentials.');
    } finally {
      setFormLoading(false);
    }
  };

  // Toggle active status inline
  const handleToggleActive = async (emp) => {
    if (emp.id === user.id) {
      alert("You cannot deactivate your own admin account.");
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.put(`/auth/employees/${emp.id}`, {
        is_active: !emp.is_active
      });
      setSuccess(`Account status for "${emp.username}" changed.`);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  // Delete employee
  const handleDeleteEmployee = async (emp) => {
    if (emp.id === user.id) {
      alert("You cannot delete your own admin account.");
      return;
    }

    if (!window.confirm(`WARNING: Are you sure you want to delete employee "${emp.username}" completely? This will clear their user records.`)) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      await api.delete(`/auth/employees/${emp.id}`);
      setSuccess(`Account "${emp.username}" deleted successfully.`);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete employee account.');
    }
  };

  return (
    <div className="fade-in-up">
      {/* Header Panel */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
        <div>
          <h4 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Employee Management</h4>
          <p className="text-muted m-0" style={{ fontSize: '0.85rem' }}>Create, edit, reset, or block shop operators and administrators</p>
        </div>
        <button 
          onClick={handleOpenAdd} 
          className="btn btn-success d-flex align-items-center gap-2 font-weight-bold"
          style={{ backgroundColor: '#2ecc71', borderColor: '#2ecc71' }}
        >
          <Plus size={16} />
          <span>Add New Account</span>
        </button>
      </div>

      {success && (
        <div className="alert alert-success d-flex align-items-center gap-2 border-0 mb-4" style={{ fontSize: '0.85rem' }}>
          <CheckCircle size={16} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 border-0 mb-4" style={{ fontSize: '0.85rem' }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Table Card */}
      <div className="dashboard-card p-0">
        <div className="table-responsive">
          <table className="table align-middle m-0" style={{ color: 'var(--text-main)' }}>
            <thead>
              <tr className="text-muted" style={{ fontSize: '0.8rem', borderBottom: '1px solid var(--border-color)' }}>
                <th className="ps-4">User</th>
                <th>Gmail Address</th>
                <th>Role</th>
                <th>Product Manager</th>
                <th>Status</th>
                <th>Created At</th>
                <th className="text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <div className="spinner-border text-success" role="status"></div>
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">No accounts registered.</td>
                </tr>
              ) : (
                employees.map(emp => (
                  <tr key={emp.id} style={{ fontSize: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-2">
                        <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px', fontWeight: '600', fontSize: '0.8rem' }}>
                          {emp.username.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <strong style={{ color: 'var(--text-main)' }}>{emp.username}</strong>
                          {emp.id === user.id && <span className="badge bg-secondary ms-1 text-white" style={{ fontSize: '0.65rem' }}>You</span>}
                        </div>
                      </div>
                    </td>
                    <td>{emp.email}</td>
                    <td>
                      <span className={`badge bg-${emp.role === 'Admin' ? 'primary' : 'success'}`}>
                        {emp.role}
                      </span>
                    </td>
                    <td>
                      {emp.role === 'Admin' ? (
                        <span className="text-muted">Full Control</span>
                      ) : (
                        <span className={`badge bg-opacity-10 text-${emp.can_manage_products ? 'success bg-success' : 'danger bg-danger'}`}>
                          {emp.can_manage_products ? 'Permitted' : 'Restricted'}
                        </span>
                      )}
                    </td>
                    <td>
                      <button 
                        onClick={() => handleToggleActive(emp)}
                        className={`btn btn-link p-0 text-decoration-none d-flex align-items-center gap-1 font-weight-bold text-${emp.is_active ? 'success' : 'danger'}`}
                        disabled={emp.id === user.id}
                        style={{ fontSize: '0.8rem' }}
                      >
                        {emp.is_active ? (
                          <>
                            <UserCheck size={14} />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <UserX size={14} />
                            <span>Locked/Suspended</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="text-muted">{new Date(emp.created_at).toLocaleDateString()}</td>
                    <td className="text-end pe-4">
                      <div className="d-flex align-items-center justify-content-end gap-2">
                        <button 
                          onClick={() => handleOpenEdit(emp)} 
                          className="btn btn-outline-info btn-xs px-2 py-1 d-flex align-items-center gap-1"
                          style={{ fontSize: '0.75rem' }}
                        >
                          <Edit size={12} />
                          <span>Edit</span>
                        </button>
                        <button 
                          onClick={() => handleOpenPassword(emp)} 
                          className="btn btn-outline-warning btn-xs px-2 py-1 d-flex align-items-center gap-1"
                          style={{ fontSize: '0.75rem' }}
                        >
                          <Key size={12} />
                          <span>Key</span>
                        </button>
                        <button 
                          onClick={() => handleDeleteEmployee(emp)} 
                          className="btn btn-outline-danger btn-xs px-2 py-1 d-flex align-items-center gap-1"
                          disabled={emp.id === user.id}
                          style={{ fontSize: '0.75rem' }}
                        >
                          <Trash2 size={12} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- ADD NEW ACCOUNT MODAL --- */}
      {showAddModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderRadius: '12px' }}>
              <div className="modal-header border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold">Create User Account</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>
              <form onSubmit={handleAddSubmit}>
                <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Username</label>
                    <div className="input-group">
                      <span className="input-group-text"><UserIcon size={14} /></span>
                      <input 
                        type="text" 
                        className="form-control" 
                        required 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Gmail Address</label>
                    <div className="input-group">
                      <span className="input-group-text"><Mail size={14} /></span>
                      <input 
                        type="email" 
                        className="form-control" 
                        required 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Initial Password</label>
                    <div className="input-group">
                      <span className="input-group-text"><Lock size={14} /></span>
                      <input 
                        type="password" 
                        className="form-control" 
                        required 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Account Role</label>
                    <select 
                      className="form-select" 
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="Employee">Employee</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                  
                  {/* Security Question */}
                  <div className="mb-3 border-top pt-3" style={{ borderColor: 'var(--border-color)' }}>
                    <label className="form-label font-weight-bold">Security Question</label>
                    <select 
                      className="form-select mb-2" 
                      value={securityQuestion}
                      onChange={(e) => setSecurityQuestion(e.target.value)}
                    >
                      {QUESTIONS_LIST.map(q => <option key={q} value={q}>{q}</option>)}
                      <option value="custom">Create custom question...</option>
                    </select>
                    {securityQuestion === 'custom' && (
                      <input 
                        type="text" 
                        className="form-control mb-2" 
                        placeholder="Type custom security question" 
                        required 
                        onChange={(e) => setSecurityQuestion(e.target.value)} 
                      />
                    )}
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Security Answer</label>
                    <div className="input-group">
                      <span className="input-group-text"><HelpCircle size={14} /></span>
                      <input 
                        type="text" 
                        className="form-control" 
                        required 
                        placeholder="Answer is case-insensitive"
                        value={securityAnswer}
                        onChange={(e) => setSecurityAnswer(e.target.value)}
                      />
                    </div>
                  </div>

                  {role === 'Employee' && (
                    <div className="mb-3 form-check form-switch mt-2">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id="checkManageProd" 
                        checked={canManageProducts}
                        onChange={(e) => setCanManageProducts(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="checkManageProd">
                        Permit Product Catalog Editing
                      </label>
                    </div>
                  )}
                </div>
                <div className="modal-footer border-top pt-2" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success" disabled={formLoading}>
                    {formLoading ? 'Creating...' : 'Create Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT ACCOUNT MODAL --- */}
      {showEditModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderRadius: '12px' }}>
              <div className="modal-header border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold">Edit Account Details</h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <form onSubmit={handleEditSubmit}>
                <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Username</label>
                    <div className="input-group">
                      <span className="input-group-text"><UserIcon size={14} /></span>
                      <input 
                        type="text" 
                        className="form-control" 
                        required 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Gmail Address</label>
                    <div className="input-group">
                      <span className="input-group-text"><Mail size={14} /></span>
                      <input 
                        type="email" 
                        className="form-control" 
                        required 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Account Role</label>
                    <select 
                      className="form-select" 
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      disabled={targetEmployee?.id === user.id}
                    >
                      <option value="Employee">Employee</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  {role === 'Employee' && (
                    <div className="mb-3 form-check form-switch mt-2">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id="checkManageProdEdit" 
                        checked={canManageProducts}
                        onChange={(e) => setCanManageProducts(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="checkManageProdEdit">
                        Permit Product Catalog Editing
                      </label>
                    </div>
                  )}
                  <div className="mb-3 form-check form-switch mt-2">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="checkActiveEdit" 
                      checked={isActive}
                      disabled={targetEmployee?.id === user.id}
                      onChange={(e) => setIsActive(e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor="checkActiveEdit">
                      Account Active (Toggle deactivation/lock)
                    </label>
                  </div>
                </div>
                <div className="modal-footer border-top pt-2" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-success" disabled={formLoading}>
                    {formLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* --- UPDATE CREDENTIALS DIRECTLY MODAL (KEY PANEL) --- */}
      {showPasswordModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderRadius: '12px' }}>
              <div className="modal-header border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title font-weight-bold">Update User Credentials (Key Panel)</h5>
                <button type="button" className="btn-close" onClick={() => setShowPasswordModal(false)}></button>
              </div>
              <form onSubmit={handlePasswordSubmit}>
                <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                  <p className="text-muted" style={{ fontSize: '0.8rem' }}>Set a new passcode key or configure security recovery questions for employee <strong>{targetEmployee?.username}</strong>.</p>
                  
                  {/* New Password field */}
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">New Password</label>
                    <div className="input-group">
                      <span className="input-group-text"><Lock size={14} /></span>
                      <input 
                        type="password" 
                        className="form-control" 
                        placeholder="Leave blank to keep existing password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Security Question configuration */}
                  <div className="mb-3 border-top pt-3" style={{ borderColor: 'var(--border-color)' }}>
                    <label className="form-label font-weight-bold">Security Question</label>
                    <select 
                      className="form-select mb-2" 
                      value={QUESTIONS_LIST.includes(securityQuestion) ? securityQuestion : 'custom'}
                      onChange={(e) => setSecurityQuestion(e.target.value)}
                    >
                      {QUESTIONS_LIST.map(q => <option key={q} value={q}>{q}</option>)}
                      <option value="custom">Create custom question...</option>
                    </select>
                    {(!QUESTIONS_LIST.includes(securityQuestion) || securityQuestion === 'custom') && (
                      <input 
                        type="text" 
                        className="form-control mb-2" 
                        placeholder="Type custom security question" 
                        required 
                        value={securityQuestion === 'custom' ? '' : securityQuestion}
                        onChange={(e) => setSecurityQuestion(e.target.value)} 
                      />
                    )}
                  </div>
                  <div className="mb-3">
                    <label className="form-label font-weight-bold">Security Answer</label>
                    <div className="input-group">
                      <span className="input-group-text"><HelpCircle size={14} /></span>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="Leave blank to keep existing answer"
                        value={securityAnswer}
                        onChange={(e) => setSecurityAnswer(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top pt-2" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPasswordModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-warning font-weight-bold text-dark" disabled={formLoading}>
                    {formLoading ? 'Saving...' : 'Save Credentials'}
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

export default Employees;
