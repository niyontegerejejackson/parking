import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/api';

export default function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [info, setInfo]   = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setInfo('');

    if (!form.username || !form.password) {
      return setError('All fields are required');
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await loginUser(form);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate('/cars');
      } else {
        await registerUser(form);
        setInfo('Account created! You can now log in.');
        setMode('login');
        setForm(f => ({ ...f, password: '' }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Grid background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(34,197,94,0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(34,197,94,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-900/80 to-brand-900/20" />

        <div className="relative z-10 flex flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center font-display font-bold text-dark-900 text-lg">P</div>
            <span className="font-display font-700 text-white text-xl">Smart<span className="text-brand-400">Park</span></span>
          </div>

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
              Parking Management System
            </div>
            <h1 className="font-display text-5xl font-800 text-white leading-tight mb-4">
              Smart<br />Parking<br />Control
            </h1>
            <p className="text-gray-400 text-base leading-relaxed max-w-sm">
              Manage parking slots, track vehicles, calculate fees, and generate real-time reports — all from one dashboard.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Slots Managed', value: '∞' },
              { label: 'Rate / Hour',   value: '500 RWF' },
              { label: 'Reports',       value: 'Daily' },
            ].map(({ label, value }) => (
              <div key={label} className="card p-4">
                <div className="font-display text-xl font-bold text-brand-400">{value}</div>
                <div className="text-xs text-gray-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-slide-up">

          <div className="mb-8">
            <h2 className="font-display text-3xl font-bold text-white mb-2">
              {mode === 'login' ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="text-gray-400 text-sm">
              {mode === 'login'
                ? 'Sign in to access the dashboard'
                : 'Register a new manager account'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Username</label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={onChange}
                className="input"
                placeholder="Enter your username"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={onChange}
                className="input"
                placeholder={mode === 'register' ? 'Min 8 chars, 1 uppercase, 1 number' : 'Enter your password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              {mode === 'register' && (
                <p className="mt-1.5 text-xs text-gray-500">Must include uppercase letter and number</p>
              )}
            </div>

            {error && <div className="alert-error">{error}</div>}
            {info  && <div className="alert-success">{info}</div>}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-gray-500">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setError(''); setInfo(''); }}
              className="text-brand-400 hover:text-brand-300 font-medium transition-colors"
            >
              {mode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
