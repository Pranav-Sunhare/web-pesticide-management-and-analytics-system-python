import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../utils/api';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { password: password });
      // Redirect to login with success query parameter
      navigate('/login?reset=success');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Password reset failed. Session may have expired. Start again.');
    } finally {
      setLoading(false);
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

      {/* Right side: Clean, premium password reset form */}
      <div 
        className="col-12 col-lg-5 d-flex align-items-center justify-content-center p-4 p-md-5 position-relative"
        style={{
          background: 'linear-gradient(135deg, #1e5631 0%, #112918 100%)',
        }}
      >
        {/* On mobile, show image as a watermark */}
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
              Set New Password
            </h2>
            <p className="text-white-50 mt-1" style={{ fontSize: '0.85rem' }}>Secure Credential Update</p>
          </div>

          <div className="text-start mb-4 d-none d-lg-block">
            <h2 className="font-weight-bold text-white mb-1" style={{ letterSpacing: '-0.03em', fontSize: '1.65rem' }}>
              Reset Password
            </h2>
            <p className="text-white-50" style={{ fontSize: '0.85rem' }}>Enter a new secure passcode key for your account</p>
          </div>

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 mb-3 border-0" style={{ fontSize: '0.85rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label text-white-50" style={{ fontSize: '0.85rem', fontWeight: '500' }}>New Password</label>
              <div className="input-group">
                <span className="input-group-text bg-white bg-opacity-10 border-0 text-white-50">
                  <Lock size={18} />
                </span>
                <input 
                  type="password" 
                  className="form-control bg-white bg-opacity-10 border-0 text-white placeholder-white-50" 
                  placeholder="Enter new password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                  style={{ color: '#fff' }}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label text-white-50" style={{ fontSize: '0.85rem', fontWeight: '500' }}>Confirm New Password</label>
              <div className="input-group">
                <span className="input-group-text bg-white bg-opacity-10 border-0 text-white-50">
                  <Lock size={18} />
                </span>
                <input 
                  type="password" 
                  className="form-control bg-white bg-opacity-10 border-0 text-white placeholder-white-50" 
                  placeholder="Confirm new password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                  style={{ color: '#fff' }}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-success w-100 py-2.5 d-flex align-items-center justify-content-center gap-2" 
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
                  <span>Resetting...</span>
                </>
              ) : (
                <span>Reset Password</span>
              )}
            </button>
          </form>

          <div className="text-center mt-4 border-top pt-3" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
            <button 
              onClick={() => navigate('/login')}
              className="btn btn-link text-white-50 p-0 text-decoration-none d-inline-flex align-items-center gap-2" 
              style={{ fontSize: '0.8rem' }}
            >
              <ArrowLeft size={14} />
              <span>Cancel and Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
