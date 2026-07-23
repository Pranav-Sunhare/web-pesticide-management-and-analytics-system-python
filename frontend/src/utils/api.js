import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Crucial for cross-origin session cookie sharing
});

// Response interceptor to handle session expiration (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear local user state
      sessionStorage.removeItem('agro_user');
      
      // We don't want to redirect if we are already on the login page or forgot password pages
      const path = window.location.pathname;
      if (!path.includes('/login') && !path.includes('/forgot-password') && !path.includes('/verify-otp') && !path.includes('/reset-password')) {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
