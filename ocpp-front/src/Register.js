import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Register({ onRegister }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [carType, setCarType] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, car_type: carType, role: 'admin' }) // role always user
      });
      let data = {};
      try {
        data = await res.json();
      } catch (jsonErr) {
        // If backend returns no JSON, fallback to empty object
        data = {};
      }
      if (res.ok) {
        if (onRegister) onRegister(data);
        setSuccess(
          <span>
            Registration successful!<br />
            <span className="text-xs text-gray-600">Welcome, {(data && (data.name || data.email)) || email}!<br />Role: {(data && data.role) || 'user'}<br />Status: {(data && data.status) || 'active'}</span><br />You can now log in.
          </span>
        );
        setTimeout(() => navigate('/login'), 1800);
      } else {
        // Log error for debugging
        console.error('Registration error:', data);
        setError(data.message || data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Network error');
      console.error('Network error:', err);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Animated Background Gradient Mesh */}
      <div className="absolute inset-0 opacity-50" style={{ background: 'var(--gradient-mesh)' }}></div>

      {/* Floating Orbs */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-float"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10 w-full max-w-md px-6 py-12 animate-slideUp">
        {/* Logo and Branding */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full blur-2xl opacity-50 animate-pulse"></div>
            <img src="/logo.png" alt="Logo" className="relative w-24 h-24 drop-shadow-2xl" />
          </div>
          <h1 className="text-3xl font-bold gradient-text mb-2">OCPP Management</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Create Your Account</p>
        </div>

        {/* Register Card */}
        <div className="glass-card rounded-2xl p-8 animate-scaleIn">
          <h2 className="text-2xl font-bold mb-6 text-center" style={{ color: 'var(--text-primary)' }}>
            Join Us Today
          </h2>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 animate-slideUp">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-red-400 text-sm font-medium">{error}</span>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/30 animate-slideUp">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-green-400 text-sm font-medium">{success}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Name Input */}
            <div className="input-group">
              <input
                type="text"
                id="name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="glass-input w-full text-white"
                placeholder=" "
                required
              />
              <label htmlFor="name">Full Name</label>
            </div>

            {/* Email Input */}
            <div className="input-group">
              <input
                type="email"
                id="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="glass-input w-full text-white"
                placeholder=" "
                required
              />
              <label htmlFor="email">Email Address</label>
            </div>

            {/* Password Input */}
            <div className="input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="glass-input w-full text-white pr-12"
                placeholder=" "
                required
              />
              <label htmlFor="password">Password</label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="password-toggle"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>

            {/* Car Type Input */}
            <div className="input-group">
              <input
                type="text"
                id="carType"
                value={carType}
                onChange={e => setCarType(e.target.value)}
                className="glass-input w-full text-white"
                placeholder=" "
                required
              />
              <label htmlFor="carType">Car Type</label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn-primary w-full text-lg font-semibold mt-2"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-grow h-px" style={{ background: 'var(--glass-border)' }}></div>
            <span className="mx-4 text-sm" style={{ color: 'var(--text-muted)' }}>or</span>
            <div className="flex-grow h-px" style={{ background: 'var(--glass-border)' }}></div>
          </div>

          {/* Login Section */}
          <div className="text-center">
            <p className="mb-3" style={{ color: 'var(--text-secondary)' }}>
              Already have an account?
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-2.5 rounded-lg font-semibold border-2 transition-all duration-300 hover:scale-105"
              style={{
                borderColor: 'var(--accent-purple)',
                color: 'var(--accent-purple)'
              }}
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          <p>© 2025 OCPP Management. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

export default Register;
