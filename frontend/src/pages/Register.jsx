import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { registerUser, clearError } from '../store/authSlice';
import { Mail, Lock, User, MapPin, Phone, UserPlus, AlertCircle, CheckCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';

// ─── Regex Patterns ───────────────────────────────────────────────────────────
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
const PHONE_REGEX = /^(\+?\d{1,4}[\s\-]?)?(\(?\d{1,4}\)?[\s\-]?)?[\d\s\-]{6,14}\d$/;

// Password strength helpers
const getPasswordStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[a-z]/.test(pwd)) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd)) score++;
  return score; // 0–5
};

const strengthLabel = (score) => {
  if (score <= 1) return { label: 'Very Weak', color: 'bg-red-500' };
  if (score === 2) return { label: 'Weak', color: 'bg-orange-500' };
  if (score === 3) return { label: 'Fair', color: 'bg-yellow-400' };
  if (score === 4) return { label: 'Strong', color: 'bg-lime-400' };
  return { label: 'Very Strong', color: 'bg-green-500' };
};

export default function Register() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState({
    fullName: false, email: false, password: false, phone: false,
  });
  const [formErrors, setFormErrors] = useState({
    fullName: '', email: '', password: '', phone: '',
  });

  const { loading, error, token } = useSelector((state) => state.auth);

  useEffect(() => { dispatch(clearError()); }, [dispatch]);
  useEffect(() => { if (token) navigate('/', { replace: true }); }, [token, navigate]);

  // ─── Validate individual fields ───────────────────────────────────────────
  const validate = (field, value) => {
    switch (field) {
      case 'fullName':
        if (!value.trim()) return 'Full name is required.';
        if (value.trim().length < 2) return 'Name must be at least 2 characters.';
        return '';
      case 'email':
        if (!value) return 'Email is required.';
        if (!EMAIL_REGEX.test(value)) return 'Enter a valid email address (e.g. user@domain.com).';
        return '';
      case 'password':
        if (!value) return 'Password is required.';
        if (!PASSWORD_REGEX.test(value))
          return 'Min 8 chars, include uppercase, lowercase, number & special character.';
        return '';
      case 'phone':
        if (value && !PHONE_REGEX.test(value)) return 'Enter a valid phone number (e.g. +201012345678).';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (field, value) => {
    const setters = { fullName: setFullName, email: setEmail, password: setPassword, phone: setPhone };
    setters[field]?.(value);
    if (touched[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: validate(field, value) }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const values = { fullName, email, password, phone };
    setFormErrors((prev) => ({ ...prev, [field]: validate(field, values[field]) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fields = ['fullName', 'email', 'password', 'phone'];
    const values = { fullName, email, password, phone };
    const newErrors = {};
    const newTouched = {};
    fields.forEach((f) => {
      newErrors[f] = validate(f, values[f]);
      newTouched[f] = true;
    });
    setFormErrors(newErrors);
    setTouched(newTouched);
    if (Object.values(newErrors).every((e) => !e)) {
      dispatch(registerUser({ email, password, fullName, address, phoneNumber: phone }));
    }
  };

  const passwordScore = getPasswordStrength(password);
  const { label: pwLabel, color: pwColor } = strengthLabel(passwordScore);

  const fieldState = (field) => {
    if (!touched[field]) return 'border-gray-800 focus:border-orange-500/50';
    if (formErrors[field]) return 'border-red-500/70 focus:border-red-500';
    return 'border-green-500/50 focus:border-green-500';
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 animate-fadeIn">
      <div className="glass-panel p-8 rounded-2xl border border-gray-800/80 shadow-2xl">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-orange-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-100">{t('authTitleRegister')}</h2>
          <p className="text-sm text-gray-500 mt-2">
            Create an account to track orders and save your delivery details.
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
        <form onSubmit={handleSubmit} noValidate className="space-y-4">

          {/* Full Name */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              {t('fullName')} *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-600">
                <User className="w-4 h-4" />
              </div>
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                onBlur={() => handleBlur('fullName')}
                className={`w-full pl-9 pr-9 py-2.5 bg-gray-900 border rounded-xl text-white focus:outline-none transition-colors text-sm ${fieldState('fullName')}`}
                placeholder="Ahmed Ali"
                autoComplete="name"
              />
              {touched.fullName && (
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  {formErrors.fullName
                    ? <AlertCircle className="w-4 h-4 text-red-500" />
                    : <CheckCircle className="w-4 h-4 text-green-500" />}
                </div>
              )}
            </div>
            {touched.fullName && formErrors.fullName && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />{formErrors.fullName}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              {t('email')} *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-600">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                className={`w-full pl-9 pr-9 py-2.5 bg-gray-900 border rounded-xl text-white focus:outline-none transition-colors text-sm ${fieldState('email')}`}
                placeholder="name@domain.com"
                autoComplete="email"
              />
              {touched.email && (
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  {formErrors.email
                    ? <AlertCircle className="w-4 h-4 text-red-500" />
                    : <CheckCircle className="w-4 h-4 text-green-500" />}
                </div>
              )}
            </div>
            {touched.email && formErrors.email && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />{formErrors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              {t('password')} *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-600">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                className={`w-full pl-9 pr-9 py-2.5 bg-gray-900 border rounded-xl text-white focus:outline-none transition-colors text-sm ${fieldState('password')}`}
                placeholder="Min 8 chars, A-z, 0-9, !@#"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password strength bar */}
            {password && (
              <div className="mt-2">
                <div className="flex gap-1 h-1 rounded-full overflow-hidden">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-full transition-all duration-300 ${i <= passwordScore ? pwColor : 'bg-gray-700'}`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[10px] text-gray-500">
                  Strength: <span className={`font-semibold ${passwordScore >= 4 ? 'text-green-400' : passwordScore >= 3 ? 'text-yellow-400' : 'text-red-400'}`}>{pwLabel}</span>
                </p>
              </div>
            )}

            {touched.password && formErrors.password && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />{formErrors.password}
              </p>
            )}

            {/* Requirements checklist */}
            {(touched.password || password) && (
              <ul className="mt-2 space-y-0.5">
                {[
                  { rule: /.{8,}/, label: 'At least 8 characters' },
                  { rule: /[A-Z]/, label: 'One uppercase letter (A-Z)' },
                  { rule: /[a-z]/, label: 'One lowercase letter (a-z)' },
                  { rule: /\d/, label: 'One number (0-9)' },
                  { rule: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, label: 'One special character (!@#...)' },
                ].map(({ rule, label }) => (
                  <li key={label} className={`flex items-center gap-1.5 text-[10px] transition-colors ${rule.test(password) ? 'text-green-400' : 'text-gray-500'}`}>
                    {rule.test(password)
                      ? <CheckCircle className="w-3 h-3 flex-shrink-0" />
                      : <div className="w-3 h-3 rounded-full border border-gray-600 flex-shrink-0" />}
                    {label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Address */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              {t('deliveryAddress')}
            </label>
            <div className="relative">
              <div className="absolute top-3 left-3 text-gray-600">
                <MapPin className="w-4 h-4" />
              </div>
              <textarea
                id="reg-address"
                rows="2"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-orange-500/50 transition-colors text-sm"
                placeholder="Street address, city, country"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              {t('phoneNumber')}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-600">
                <Phone className="w-4 h-4" />
              </div>
              <input
                id="reg-phone"
                type="text"
                value={phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                className={`w-full pl-9 pr-9 py-2.5 bg-gray-900 border rounded-xl text-white focus:outline-none transition-colors text-sm ${fieldState('phone')}`}
                placeholder="+201012345678"
                autoComplete="tel"
              />
              {touched.phone && phone && (
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  {formErrors.phone
                    ? <AlertCircle className="w-4 h-4 text-red-500" />
                    : <CheckCircle className="w-4 h-4 text-green-500" />}
                </div>
              )}
            </div>
            {touched.phone && formErrors.phone && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />{formErrors.phone}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-4 rounded-xl font-bold text-sm text-white glow-button flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            {loading ? t('processing') : t('register')}
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-gray-800/80">
          <Link
            to="/login"
            className="text-xs text-orange-400 hover:text-orange-300 font-medium transition-colors"
          >
            {t('hasAccount')}
          </Link>
        </div>

      </div>
    </div>
  );
}
