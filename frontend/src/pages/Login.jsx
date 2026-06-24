import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { loginUser, clearError } from '../store/authSlice';
import { Mail, Lock, LogIn, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';

// ─── Regex Patterns ───────────────────────────────────────────────────────────
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;

export default function Login() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [formErrors, setFormErrors] = useState({ email: '', password: '' });

  const { loading, error, token } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (token) {
      const redirectUrl = searchParams.get('redirect') || '/';
      navigate(redirectUrl, { replace: true });
    }
  }, [token, navigate, searchParams]);

  // ─── Validate on every change ─────────────────────────────────────────────
  const validate = (field, value) => {
    if (field === 'email') {
      if (!value) return 'Email is required.';
      if (!EMAIL_REGEX.test(value)) return 'Enter a valid email address (e.g. user@domain.com).';
      return '';
    }
    if (field === 'password') {
      if (!value) return 'Password is required.';
      if (!PASSWORD_REGEX.test(value))
        return 'Min 8 chars, include uppercase, lowercase, number & special character.';
      return '';
    }
    return '';
  };

  const handleChange = (field, value) => {
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);
    if (touched[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: validate(field, value) }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value = field === 'email' ? email : password;
    setFormErrors((prev) => ({ ...prev, [field]: validate(field, value) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const emailErr = validate('email', email);
    const passErr = validate('password', password);
    setFormErrors({ email: emailErr, password: passErr });
    setTouched({ email: true, password: true });
    if (!emailErr && !passErr) {
      dispatch(loginUser({ email, password }));
    }
  };

  const isEmailValid = touched.email && !formErrors.email && email;
  const isPasswordValid = touched.password && !formErrors.password && password;

  return (
    <div className="max-w-md mx-auto px-4 py-16 animate-fadeIn">
      <div className="glass-panel p-8 rounded-2xl border border-gray-800/80 shadow-2xl">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-orange-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <LogIn className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-100">{t('authTitleLogin')}</h2>
          <p className="text-sm text-gray-500 mt-2">
            Welcome back! Enter your details to get cooking.
          </p>
        </div>

        {/* Server Error Display */}
        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-950/40 border border-red-900/30 text-red-400 flex items-center gap-2.5 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">

          {/* Email input */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              {t('email')}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-600">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                className={`w-full pl-10 pr-10 py-3 bg-gray-900 border rounded-xl text-white focus:outline-none transition-colors text-sm ${
                  touched.email && formErrors.email
                    ? 'border-red-500/70 focus:border-red-500'
                    : isEmailValid
                    ? 'border-green-500/50 focus:border-green-500'
                    : 'border-gray-800 focus:border-orange-500/50'
                }`}
                placeholder="you@example.com"
                autoComplete="email"
              />
              {/* Validity icon */}
              {touched.email && (
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  {formErrors.email
                    ? <AlertCircle className="w-4 h-4 text-red-500" />
                    : <CheckCircle className="w-4 h-4 text-green-500" />
                  }
                </div>
              )}
            </div>
            {touched.email && formErrors.email && (
              <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />
                {formErrors.email}
              </p>
            )}
          </div>

          {/* Password input */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              {t('password')}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-600">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                className={`w-full pl-10 pr-10 py-3 bg-gray-900 border rounded-xl text-white focus:outline-none transition-colors text-sm ${
                  touched.password && formErrors.password
                    ? 'border-red-500/70 focus:border-red-500'
                    : isPasswordValid
                    ? 'border-green-500/50 focus:border-green-500'
                    : 'border-gray-800 focus:border-orange-500/50'
                }`}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              {/* Toggle visibility */}
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {touched.password && formErrors.password && (
              <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />
                {formErrors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-xl font-bold text-sm text-white glow-button flex items-center justify-center cursor-pointer disabled:opacity-50"
          >
            {loading ? t('processing') : t('login')}
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-gray-800/80">
          <Link
            to="/register"
            className="text-xs text-orange-400 hover:text-orange-300 font-medium transition-colors"
          >
            {t('noAccount')}
          </Link>
        </div>

      </div>
    </div>
  );
}
