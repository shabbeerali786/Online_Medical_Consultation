import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import heroMedicalImg from '../assets/hero-medical.svg';

const REMEMBER_KEY = 'medicare_remember_login';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    userType: 'patient'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.email) {
          setFormData((prev) => ({
            ...prev,
            email: parsed.email,
            userType: parsed.userType || prev.userType
          }));
          setRememberMe(true);
        }
      }
    } catch {
      // Ignore malformed remembered login data
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    const result = await login(formData.email, formData.password, formData.userType);

    if (result.success) {
      if (rememberMe) {
        localStorage.setItem(
          REMEMBER_KEY,
          JSON.stringify({ email: formData.email, userType: formData.userType })
        );
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }

      // Redirect based on user type
      switch (formData.userType) {
        case 'patient':
          navigate('/patient/dashboard');
          break;
        case 'doctor':
          navigate('/doctor/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/');
      }
    } else {
      setError(result.error || 'Login failed');
    }
  };

  const roles = [
    { value: 'patient', label: 'Patient' },
    { value: 'doctor', label: 'Doctor' },
    { value: 'admin', label: 'Admin' }
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex flex-col justify-between">
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl shadow-blue-900/10 border border-blue-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Side: Login Form */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="mb-7">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Secure Patient &amp; Doctor Portal</span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Welcome back
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Sign in to manage appointments, prescriptions, and consultations.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div
                  role="alert"
                  className="flex items-start space-x-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm"
                >
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {/* Role Selector */}
              <div>
                <label htmlFor="userType" className="block text-sm font-semibold text-slate-700 mb-2">
                  I am signing in as
                </label>
                <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl" role="group" aria-label="Account type">
                  {roles.map((role) => (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, userType: role.value })}
                      className={`py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
                        formData.userType === role.value
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>
                <select
                  id="userType"
                  name="userType"
                  value={formData.userType}
                  onChange={handleChange}
                  className="sr-only"
                  aria-hidden="true"
                  tabIndex={-1}
                >
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="block w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="you@example.com"
                />
              </div>

              {/* Password with Show/Hide */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full pl-4 pr-11 py-2.5 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-sm">
                <label className="inline-flex items-center space-x-2 cursor-pointer select-none text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => setShowForgotInfo(!showForgotInfo)}
                  className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              {showForgotInfo && (
                <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-xs text-blue-800 leading-relaxed">
                  Need help recovering your account? Contact support at{' '}
                  <span className="font-semibold">support@medicareconnect.health</span> or ask your
                  system administrator to assist.
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2.5 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="font-semibold text-blue-600 hover:text-blue-700">
                Create a free account
              </Link>
            </p>
          </div>

          {/* Right Side: Medical Illustration Panel */}
          <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-blue-600 via-blue-700 to-emerald-600 p-10 text-white flex-col justify-between relative overflow-hidden">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-emerald-100 mb-4">
                MediCareConnect
              </span>
              <h2 className="text-2xl font-bold leading-snug">
                Your Trusted Space for Online Medical Consultations
              </h2>
              <p className="mt-2 text-sm text-blue-100 leading-relaxed">
                Access scheduled appointments, upload diagnostic reports, message your physician,
                and review digital prescriptions anytime.
              </p>
            </div>

            <div className="my-6 rounded-2xl bg-white/95 p-2 shadow-xl">
              <img
                src={heroMedicalImg}
                alt="Doctor conducting an online medical consultation"
                className="w-full h-auto rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center space-x-2 bg-white/10 rounded-xl px-3 py-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-300 flex-shrink-0" />
                <span>Verified Specialists</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/10 rounded-xl px-3 py-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-300 flex-shrink-0" />
                <span>Private Health Records</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Consistent Minimal Footer */}
      <footer className="py-4 px-4 text-center text-xs text-slate-500 border-t border-blue-100/80 bg-white/70">
        &copy; {new Date().getFullYear()} Online Medical Consultation &bull;{' '}
        <Link to="/#contact" className="text-blue-600 hover:underline">
          Contact Support
        </Link>
      </footer>
    </div>
  );
};

export default Login;
