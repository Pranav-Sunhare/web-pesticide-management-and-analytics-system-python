import React, { useState, useEffect } from 'react';
import { 
  Database, 
  ListRestart, 
  History,
  AlertCircle,
  CheckCircle,
  ShieldAlert
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const { user, isAdmin } = useAuth();
  
  // Admin Database Backup States
  const [backups, setBackups] = useState([]);
  
  // Admin System Logs States
  const [auditLogs, setAuditLogs] = useState([]);

  // UI States
  const [loading, setLoading] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState('');
  const [backupError, setBackupError] = useState('');
  const [logsLoading, setLogsLoading] = useState(false);

  // Load Admin Data on mount (Backups and Audit Logs)
  const fetchAdminData = async () => {
    if (!isAdmin()) return;
    try {
      setLogsLoading(true);
      const [backupsRes, logsRes] = await Promise.all([
        api.get('/reports/backups'),
        api.get('/reports/logs')
      ]);
      setBackups(backupsRes.data);
      setAuditLogs(logsRes.data);
    } catch (err) {
      console.error('Failed to load admin registry logs:', err);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [user]);

  // Create Database Backup
  const handleCreateBackup = async () => {
    setBackupSuccess('');
    setBackupError('');
    
    try {
      setLoading(true);
      const res = await api.post('/reports/backup');
      setBackupSuccess(res.data.message);
      
      // Reload backups registry
      fetchAdminData();
    } catch (err) {
      setBackupError(err.response?.data?.message || 'Failed to create DB backup.');
    } finally {
      setLoading(false);
    }
  };

  // Restore Database Backup
  const handleRestoreBackup = async (filename) => {
    if (!window.confirm(`CRITICAL WARNING: Restoring the database to "${filename}" will overwrite all active transaction data, stocks, and bills. Are you sure you want to proceed?`)) {
      return;
    }
    
    setBackupSuccess('');
    setBackupError('');
    
    try {
      setLoading(true);
      const res = await api.post('/reports/restore', { filename });
      setBackupSuccess(res.data.message);
      
      // Reload backups registry
      fetchAdminData();
    } catch (err) {
      setBackupError(err.response?.data?.message || 'Failed to restore database.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin()) {
    return (
      <div className="dashboard-card d-flex flex-column align-items-center justify-content-center text-center p-5 mt-4">
        <ShieldAlert size={50} className="text-muted mb-3" />
        <h5 className="font-weight-bold">System Administration Required</h5>
        <p className="text-muted" style={{ fontSize: '0.85rem', maxWidth: '300px' }}>Database backup directories and system configurations are locked to admin roles.</p>
      </div>
    );
  }

  return (
    <div className="fade-in-up">
      <div className="row g-4">
        {/* Database Backups manager card (Admin Only) */}
        <div className="col-12">
          <div className="dashboard-card d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
                <div className="d-flex align-items-center gap-2">
                  <Database className="text-success" size={20} />
                  <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>Database Backup &amp; Recovery</h5>
                </div>
                <button onClick={handleCreateBackup} className="btn btn-sm btn-success" disabled={loading}>
                  <span>Create DB Backup</span>
                </button>
              </div>

              {backupSuccess && (
                <div className="alert alert-success d-flex align-items-center gap-2 border-0 mb-3" style={{ fontSize: '0.85rem' }}>
                  <CheckCircle size={16} />
                  <span>{backupSuccess}</span>
                </div>
              )}

              {backupError && (
                <div className="alert alert-danger d-flex align-items-center gap-2 border-0 mb-3" style={{ fontSize: '0.85rem' }}>
                  <AlertCircle size={16} />
                  <span>{backupError}</span>
                </div>
              )}

              <p className="text-muted" style={{ fontSize: '0.8rem' }}>Create snapshot dumps of your database files or restore old configurations below.</p>

              <div className="table-responsive mt-3" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                <table className="table align-middle" style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>
                  <thead>
                    <tr className="text-muted" style={{ fontSize: '0.75rem' }}>
                      <th>Backup Name</th>
                      <th>Created At</th>
                      <th className="text-end">Size</th>
                      <th className="text-center">Restore</th>
                    </tr>
                  </thead>
                  <tbody>
                    {backups.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center py-3 text-muted">No database backup files found.</td>
                      </tr>
                    ) : (
                      backups.map(b => (
                        <tr key={b.filename}>
                          <td className="font-weight-bold">{b.filename}</td>
                          <td className="text-muted">{new Date(b.created_at).toLocaleString()}</td>
                          <td className="text-end font-weight-bold">{(b.size_bytes / 1024).toFixed(1)} KB</td>
                          <td className="text-center">
                            <button 
                              onClick={() => handleRestoreBackup(b.filename)} 
                              className="btn btn-xs btn-outline-danger px-2.5 py-0.5 d-inline-flex align-items-center gap-1"
                              style={{fontSize: '0.75rem'}}
                              disabled={loading}
                            >
                              <ListRestart size={12} />
                              <span>Restore</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="alert alert-warning d-flex align-items-start gap-2 border-0 mt-4 m-0" style={{ fontSize: '0.75rem' }}>
              <ShieldAlert size={18} className="text-warning flex-shrink-0" />
              <span>Restoring files will immediately overwrite active database tables. Ensure users are logged out before applying database changes.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs Trail Panel */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="dashboard-card">
            <div className="d-flex align-items-center gap-2 mb-3 border-bottom pb-2" style={{ borderColor: 'var(--border-color)' }}>
              <History className="text-success" size={20} />
              <h5 className="m-0 font-weight-bold" style={{ color: 'var(--text-main)' }}>System Audit Trail Log</h5>
            </div>

            <div className="table-responsive" style={{ maxHeight: '350px', overflowY: 'auto' }}>
              <table className="table align-middle" style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>
                <thead>
                  <tr className="text-muted" style={{ fontSize: '0.75rem' }}>
                    <th style={{width: '60px'}}>Log ID</th>
                    <th style={{width: '160px'}}>Timestamp</th>
                    <th style={{width: '160px'}}>Operator</th>
                    <th style={{width: '180px'}}>Action</th>
                    <th>Activity Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logsLoading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4">
                        <div className="spinner-border text-success spinner-border-sm" role="status"></div>
                      </td>
                    </tr>
                  ) : auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-3 text-muted">No audit activity logs recorded.</td>
                    </tr>
                  ) : (
                    auditLogs.map(log => (
                      <tr key={log.id}>
                        <td className="text-muted">#{log.id}</td>
                        <td className="text-muted">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="font-weight-bold">{log.username}</td>
                        <td>
                          <span className={`badge bg-${
                            log.action.includes('DELETION') || log.action.includes('DELETE') ? 'danger' :
                            log.action.includes('UPDATE') ? 'warning text-dark' :
                            log.action.includes('CREATE') || log.action.includes('STOCK_IN') ? 'success' :
                            'secondary'
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="text-muted" style={{fontSize: '0.8rem'}}>{log.details}</td>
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

export default Settings;
