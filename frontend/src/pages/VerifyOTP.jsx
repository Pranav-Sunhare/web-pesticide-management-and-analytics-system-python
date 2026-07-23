import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Leaf, Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../utils/api';

const VerifyOTP = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!email) {
      navigate('/forgot-password');
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (otpCode.length !== 6) {
      setError('Please enter a valid 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/verify-otp', { 
        email: email, 
        otp_code: otpCode.trim() 
      });
      // Redirect to Reset Password page
      navigate('/reset-password');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'OTP verification failed. Check the code and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="d-flex align-items-center justify-content-center min-vh-100 p-3"
      style={{
        background: 'linear-gradient(135deg, #1e5631 0%, #112918 100%)',
        color: '#ffffff'
      }}
    >
      <div 
        className="glass-panel p-4 p-md-5 w-100 fade-in-up" 
        style={{ 
          maxWidth: '440px',
          boxShadow: '0 15px 35px rgba(0, 0, 0, 0.3)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <div className="text-center mb-4">
          <div 
            className="d-inline-flex align-items-center justify-content-center bg-white rounded-circle mb-3 p-3 shadow-lg"
            style={{ width: '70px', height: '70px' }}
          >
            <Leaf size={36} className="text-success" style={{ fill: '#2ecc71', stroke: '#1e5631' }} />
          </div>
          <h2 className="font-weight-bold m-0" style={{ letterSpacing: '-0.03em', color: '#ffffff', fontSize: '1.45rem' }}>
            Verify Passcode
          </h2>
          <p className="text-white-50 mt-1" style={{ fontSize: '0.85rem' }}>Enter the OTP sent to {email}</p>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 mb-3 border-0" style={{ fontSize: '0.85rem' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="form-label text-white-50" style={{ fontSize: '0.85rem', fontWeight: '500' }}>6-Digit OTP Code</label>
            <div className="input-group">
              <span className="input-group-text bg-white bg-opacity-10 border-0 text-white-50">
                <Lock size={18} />
              </span>
              <input 
                type="text" 
                maxLength="6"
                className="form-control bg-white bg-opacity-10 border-0 text-white placeholder-white-50 text-center font-weight-bold" 
                placeholder="Enter 6 digits" 
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                disabled={loading}
                required
                style={{ color: '#fff', fontSize: '1.25rem', letterSpacing: '0.3em' }}
              />
            </div>
            <small className="text-white-50 d-block mt-2" style={{ fontSize: '0.75rem' }}>
              OTP expires in 5 minutes. You have a maximum of 5 attempts.
            </small>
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
                <span>Verifying...</span>
              </>
            ) : (
              <span>Verify Code</span>
            )}
          </button>
        </form>

        <div className="text-center mt-4 border-top pt-3" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <button 
            onClick={() => navigate('/forgot-password')}
            className="btn btn-link text-white-50 p-0 text-decoration-none d-inline-flex align-items-center gap-2" 
            style={{ fontSize: '0.8rem' }}
          >
            <ArrowLeft size={14} />
            <span>Request New OTP</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
