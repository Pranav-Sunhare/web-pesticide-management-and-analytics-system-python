import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Lock, User, AlertCircle } from 'lucide-react';

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Login Fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // UI States
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSessionExpired, setShowSessionExpired] = useState(false);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (searchParams.get('expired') === 'true') {
      setShowSessionExpired(true);
    }
    if (searchParams.get('reset') === 'success') {
      setSuccess('Password reset successfully. Please log in with your new password.');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!username.trim() || !password.trim()) {
      setError('Please fill in both username and password.');
      return;
    }
    
    setLoading(true);
    const res = await login(username.trim(), password);
    setLoading(false);
    
    if (res.success) {
      navigate('/');
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="d-flex min-vh-100" style={{ backgroundColor: '#112918' }}>
      {/* Left side: Beautiful image block (hidden on mobile) */}
      <div 
        className="d-none d-lg-flex col-lg-7 position-relative flex-column justify-content-end p-5 text-white fade-in"
        style={{
          background: 'linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.8)), url("/login_bg.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          boxShadow: 'inset -20px 0 30px rgba(0,0,0,0.5)'
        }}
      >
        <div className="position-absolute top-0 start-0 p-5">
          <div className="d-flex align-items-center gap-2 bg-black bg-opacity-30 py-2 px-3.5 rounded-pill" style={{ backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Leaf size={22} className="text-success" style={{ fill: '#2ecc71', stroke: '#1e5631' }} />
            <span className="font-weight-bold" style={{ letterSpacing: '0.08em', fontSize: '0.9rem' }}>SHREE HARI KENDRA</span>
          </div>
        </div>
        <div className="mb-4" style={{ maxWidth: '640px' }}>
          <h1 className="display-4 font-weight-bold mb-3" style={{ lineHeight: '1.15', textShadow: '0 4px 12px rgba(0,0,0,0.6)', letterSpacing: '-0.02em' }}>
            Empowering Farmers, Supporting Healthy Yields
          </h1>
          <p className="lead text-white-50" style={{ fontSize: '1.15rem', textShadow: '0 2px 6px rgba(0,0,0,0.6)', fontWeight: '400' }}>
            Optimize your agricultural store inventory, track pesticide batch expiry dates, and manage transactions seamlessly.
          </p>
        </div>
        <div className="border-top border-white border-opacity-10 pt-3 text-white-50" style={{ fontSize: '0.8rem', letterSpacing: '0.02em' }}>
          © {new Date().getFullYear()} Shree Hari Krishi Seva Kendra. All rights reserved.
        </div>
      </div>

      {/* Right side: Clean, premium login form */}
      <div 
        className="col-12 col-lg-5 d-flex align-items-center justify-content-center p-4 p-md-5 position-relative"
        style={{
          background: 'linear-gradient(135deg, #1e5631 0%, #112918 100%)',
        }}
      >
        {/* On mobile, show image as a subtle background watermark */}
        <div 
          className="d-lg-none position-absolute top-0 start-0 w-100 h-100"
          style={{
            background: 'linear-gradient(rgba(17, 41, 24, 0.88), rgba(17, 41, 24, 0.96)), url("/login_bg.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: 1
          }}
        ></div>

        <div className="w-100" style={{ maxWidth: '380px', zIndex: 2 }}>
          <div className="text-center mb-4 d-lg-none">
            <div 
              className="d-inline-flex align-items-center justify-content-center bg-white rounded-circle mb-3 p-3 shadow-lg"
              style={{ width: '70px', height: '70px' }}
            >
              <Leaf size={36} className="text-success" style={{ fill: '#2ecc71', stroke: '#1e5631' }} />
            </div>
            <h2 className="font-weight-bold m-0 text-white" style={{ letterSpacing: '-0.03em', fontSize: '1.45rem' }}>
              Shree Hari Krishi Seva Kendra
            </h2>
            <p className="text-white-50 mt-1" style={{ fontSize: '0.85rem' }}>Pesticide Inventory & Analytics</p>
          </div>

          <div className="text-start mb-4 d-none d-lg-block">
            <h2 className="font-weight-bold text-white mb-1" style={{ letterSpacing: '-0.03em', fontSize: '1.65rem' }}>
              Sign In
            </h2>
            <p className="text-white-50" style={{ fontSize: '0.85rem' }}>Enter your credentials to access the portal</p>
          </div>

          {showSessionExpired && (
            <div className="alert alert-warning d-flex align-items-center gap-2 py-2 px-3 mb-3 border-0" style={{ fontSize: '0.85rem' }}>
              <AlertCircle size={16} />
              <span>Session expired. Please log in again.</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success d-flex align-items-center gap-2 py-2 px-3 mb-3 border-0" style={{ fontSize: '0.85rem' }}>
              <AlertCircle size={16} />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 mb-3 border-0" style={{ fontSize: '0.85rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label text-white-50" style={{ fontSize: '0.85rem', fontWeight: '500' }}>Username</label>
              <div className="input-group">
                <span className="input-group-text bg-white bg-opacity-10 border-0 text-white-50">
                  <User size={18} />
                </span>
                <input 
                  type="text" 
                  className="form-control bg-white bg-opacity-10 border-0 text-white placeholder-white-50" 
                  placeholder="Enter username" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  required
                  style={{ color: '#fff' }}
                />
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex align-items-center justify-content-between mb-1">
                <label className="form-label text-white-50 m-0" style={{ fontSize: '0.85rem', fontWeight: '500' }}>Password</label>
                <button 
                  type="button" 
                  className="btn btn-link text-success p-0 text-decoration-none" 
                  style={{ fontSize: '0.8rem', fontWeight: '500' }}
                  onClick={() => navigate('/forgot-password')}
                >
                  Forgot Password?
                </button>
              </div>
              <div className="input-group">
                <span className="input-group-text bg-white bg-opacity-10 border-0 text-white-50">
                  <Lock size={18} />
                </span>
                <input 
                  type="password" 
                  className="form-control bg-white bg-opacity-10 border-0 text-white placeholder-white-50" 
                  placeholder="Enter password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                  style={{ color: '#fff' }}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-success w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 mt-4" 
              style={{ 
                fontWeight: '600', 
                backgroundColor: '#2ecc71', 
                borderColor: '#2ecc71',
                boxShadow: '0 4px 15px rgba(46, 204, 113, 0.4)'
              }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Login</span>
              )}
            </button>
          </form>

          <div className="text-center mt-4 border-top pt-3" style={{ borderColor: 'rgba(255,255,255,0.1)', fontSize: '0.8rem' }}>
            <span className="text-white-50">
              For login help, contact your supervisor.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
