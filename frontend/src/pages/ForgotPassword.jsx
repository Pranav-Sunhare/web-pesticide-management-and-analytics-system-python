import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, User, AlertCircle, ArrowLeft, HelpCircle } from 'lucide-react';
import api from '../utils/api';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = Username, 2 = Security Question
  const [username, setUsername] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUsernameSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim()) {
      setError('Please enter your account username.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { username: username.trim() });
      setQuestion(res.data.question);
      setStep(2);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to locate user account. Check the username.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!answer.trim()) {
      setError('Please enter your security answer.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/verify-security-answer', { 
        username: username.trim(), 
        answer: answer.trim() 
      });
      // Redirect to Reset Password page
      navigate('/reset-password');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Verification failed. Please check your answer.');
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

      {/* Right side: Clean, premium forgot password form */}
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
              Recover Credentials
            </h2>
            <p className="text-white-50 mt-1" style={{ fontSize: '0.85rem' }}>Security Question Recovery</p>
          </div>

          <div className="text-start mb-4 d-none d-lg-block">
            <h2 className="font-weight-bold text-white mb-1" style={{ letterSpacing: '-0.03em', fontSize: '1.65rem' }}>
              Recover Account
            </h2>
            <p className="text-white-50" style={{ fontSize: '0.85rem' }}>Verify security questions to reset credentials</p>
          </div>

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 mb-3 border-0" style={{ fontSize: '0.85rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleUsernameSubmit}>
              <div className="mb-4">
                <label className="form-label text-white-50" style={{ fontSize: '0.85rem', fontWeight: '500' }}>Account Username</label>
                <div className="input-group">
                  <span className="input-group-text bg-white bg-opacity-10 border-0 text-white-50">
                    <User size={18} />
                  </span>
                  <input 
                    type="text" 
                    className="form-control bg-white bg-opacity-10 border-0 text-white placeholder-white-50" 
                    placeholder="Enter your username" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    required
                    style={{ color: '#fff' }}
                  />
                </div>
                <small className="text-white-50 d-block mt-2" style={{ fontSize: '0.75rem' }}>
                  Enter your username so we can look up your registered security question.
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
                    <span>Finding Account...</span>
                  </>
                ) : (
                  <span>Find Account</span>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAnswerSubmit}>
              <div className="mb-3">
                <label className="form-label text-white-50" style={{ fontSize: '0.85rem', fontWeight: '500' }}>Your Security Question</label>
                <div className="p-3 bg-white bg-opacity-10 rounded text-white font-weight-bold d-flex gap-2 align-items-center" style={{ fontSize: '0.9rem' }}>
                  <HelpCircle size={18} className="text-success flex-shrink-0" />
                  <span>{question}</span>
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label text-white-50" style={{ fontSize: '0.85rem', fontWeight: '500' }}>Your Answer</label>
                <input 
                  type="text" 
                  className="form-control bg-white bg-opacity-10 border-0 text-white placeholder-white-50" 
                  placeholder="Enter answer" 
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={loading}
                  required
                  style={{ color: '#fff' }}
                />
                <small className="text-white-50 d-block mt-2" style={{ fontSize: '0.75rem' }}>
                  Case-insensitive check. Maximum of 5 incorrect attempts before account lock.
                </small>
              </div>

              <div className="d-flex gap-3">
                <button 
                  type="button"
                  className="btn btn-outline-secondary w-50 py-2"
                  onClick={() => setStep(1)}
                  disabled={loading}
                  style={{ borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }}
                >
                  Back
                </button>
                <button 
                  type="submit" 
                  className="btn btn-success w-50 py-2 d-flex align-items-center justify-content-center gap-2" 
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
                      <span>Verify Answer...</span>
                    </>
                  ) : (
                    <span>Verify Answer</span>
                  )}
                </button>
              </div>
            </form>
          )}

          <div className="text-center mt-4 border-top pt-3" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
            <button 
              onClick={() => navigate('/login')}
              className="btn btn-link text-white-50 p-0 text-decoration-none d-inline-flex align-items-center gap-2" 
              style={{ fontSize: '0.8rem' }}
            >
              <ArrowLeft size={14} />
              <span>Back to Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
