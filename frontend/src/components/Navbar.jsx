import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { logout } from '../store/authSlice';
import { Menu, X, ShoppingBag, Globe, User, LogOut, ShieldAlert, ClipboardList } from 'lucide-react';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isOpen, setIsOpen] = useState(false);
  
  const { user } = useSelector((state) => state.auth);
  const { totalItems } = useSelector((state) => state.cart);
  
  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setIsOpen(false);
  };
  
  const toggleLanguage = () => {
    const nextLng = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(nextLng);
  };
  
  const isActive = (path) => location.pathname === path;
  
  const activeClass = "text-orange-500 font-semibold border-b-2 border-orange-500 pb-1";
  const inactiveClass = "text-gray-300 hover:text-orange-400 transition-colors pb-1";
  
  return (
    <nav className="sticky top-0 z-50 glass-panel shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-xl sm:text-2xl bg-gradient-to-r from-white via-gray-200 to-orange-400 bg-clip-text text-transparent tracking-wide">
                {t('appName')}
              </span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className={isActive('/') ? activeClass : inactiveClass}>
              {t('home')}
            </Link>
            
            {user && (
              <Link to="/orders" className={isActive('/orders') ? activeClass : inactiveClass}>
                {t('myOrders')}
              </Link>
            )}
            
            {user && user.role === 'Admin' && (
              <Link to="/admin" className="flex items-center gap-1.5 text-red-400 hover:text-red-300 border-red-500 font-semibold transition-colors">
                <ShieldAlert className="w-4 h-4" />
                {t('adminDashboard')}
              </Link>
            )}
          </div>
          
          {/* Utility Buttons (Language, Cart, Auth) */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Language Switcher */}
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 hover:text-orange-400 hover:border-orange-500/30 transition-all font-medium text-sm cursor-pointer"
            >
              <Globe className="w-4 h-4 text-orange-500" />
              <span>{i18n.language === 'en' ? 'العربية' : 'English'}</span>
            </button>
            
            {/* Shopping Cart */}
            <Link to="/cart" className="relative p-2 rounded-lg bg-gray-900 border border-gray-800 hover:border-orange-500/30 text-gray-300 hover:text-orange-400 transition-all">
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center animate-bounce shadow-md">
                  {totalItems}
                </span>
              )}
            </Link>
            
            {/* User Profile / Login */}
            {user ? (
              <div className="flex items-center gap-3 pl-4 border-l border-gray-800 rtl:pl-0 rtl:pr-4 rtl:border-l-0 rtl:border-r">
                <div className="text-right hidden lg:block">
                  <p className="text-xs text-gray-400 font-medium">Hello,</p>
                  <p className="text-sm text-gray-200 font-bold max-w-[120px] truncate">{user.fullName}</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-red-950/40 border border-red-900/30 text-red-400 hover:bg-red-900/40 hover:text-red-300 transition-all cursor-pointer"
                  title={t('logout')}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link 
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  {t('login')}
                </Link>
                <Link 
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white glow-button hover:opacity-90"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>
          
          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            {/* Language Icon Button */}
            <button onClick={toggleLanguage} className="p-2 text-gray-300 hover:text-orange-400">
              <Globe className="w-5 h-5 text-orange-500" />
            </button>
            
            {/* Cart Icon Button */}
            <Link to="/cart" className="relative p-2 text-gray-300 hover:text-orange-400">
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-orange-600 text-white font-bold text-[10px] flex items-center justify-center shadow-md">
                  {totalItems}
                </span>
              )}
            </Link>
            
            {/* Toggle Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 hover:text-white focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          
        </div>
      </div>
      
      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden glass-panel border-t border-gray-800 animate-fadeIn">
          <div className="px-2 pt-4 pb-4 space-y-2">
            
            <Link 
              to="/" 
              onClick={() => setIsOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-base font-semibold ${isActive('/') ? 'bg-orange-500/10 text-orange-500' : 'text-gray-300 hover:bg-gray-800/40'}`}
            >
              {t('home')}
            </Link>
            
            {user && (
              <Link 
                to="/orders" 
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-base font-semibold ${isActive('/orders') ? 'bg-orange-500/10 text-orange-500' : 'text-gray-300 hover:bg-gray-800/40'}`}
              >
                {t('myOrders')}
              </Link>
            )}
            
            {user && user.role === 'Admin' && (
              <Link 
                to="/admin" 
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-base font-semibold bg-red-950/20 text-red-400 hover:bg-red-950/40`}
              >
                {t('adminDashboard')}
              </Link>
            )}
            
            <div className="pt-4 mt-4 border-t border-gray-800 px-3">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-semibold text-gray-200">{user.fullName}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-950/30 border border-red-900/30 text-red-400 hover:bg-red-900/30 font-medium transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('logout')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 rounded-lg text-center text-sm font-semibold text-gray-300 hover:text-white bg-gray-900 border border-gray-800"
                  >
                    {t('login')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 rounded-lg text-center text-sm font-semibold text-white glow-button"
                  >
                    {t('register')}
                  </Link>
                </div>
              )}
            </div>
            
          </div>
        </div>
      )}
    </nav>
  );
}
