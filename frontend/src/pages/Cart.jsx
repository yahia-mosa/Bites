import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { updateQuantity, removeFromCart } from '../store/cartSlice';
import { Trash2, Plus, Minus, ArrowRight, ArrowLeft, ShoppingBag } from 'lucide-react';

export default function Cart() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, totalAmount } = useSelector((state) => state.cart);
  const { token } = useSelector((state) => state.auth);

  const handleQtyChange = (productId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty > 0) {
      dispatch(updateQuantity({ productId, quantity: newQty }));
    }
  };

  const handleRemove = (productId) => {
    dispatch(removeFromCart(productId));
  };

  const handleCheckout = () => {
    if (token) {
      navigate('/checkout');
    } else {
      navigate('/login?redirect=checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center animate-fadeIn">
        <div className="w-20 h-20 rounded-full bg-orange-950/20 border border-orange-500/20 flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10 text-orange-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-200 mb-2">{t('cartTitle')}</h2>
        <p className="text-gray-400 mb-8 max-w-sm mx-auto">{t('cartEmpty')}</p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white glow-button"
        >
          {i18n.language === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{i18n.language === 'ar' ? 'اذهب لقائمة الطعام' : 'Back to Menu'}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 animate-fadeIn">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-100 flex items-center gap-3 mb-8">
        <ShoppingBag className="w-7 h-7 text-orange-500" />
        <span>{t('cartTitle')}</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div 
              key={item.id}
              className="glass-card p-4 rounded-xl flex items-center gap-4 relative shadow-sm"
            >
              {/* Product Thumbnail */}
              <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-900">
                <img 
                  src={item.imageUrl} 
                  alt={i18n.language === 'ar' ? item.nameAr : item.nameEn}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Title & Description */}
              <div className="flex-grow min-w-0 pr-4">
                <h3 className="text-sm sm:text-base font-bold text-gray-100 truncate mb-1">
                  {i18n.language === 'ar' ? item.nameAr : item.nameEn}
                </h3>
                <p className="text-xs text-orange-500 font-extrabold">
                  {t('currency')}{item.price.toFixed(2)}
                </p>
              </div>

              {/* Quantity Changer */}
              <div className="flex items-center gap-2 border border-gray-800 rounded-lg bg-gray-900 p-1">
                <button
                  onClick={() => handleQtyChange(item.id, item.quantity, -1)}
                  className="p-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors cursor-pointer"
                  disabled={item.quantity <= 1}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center text-sm font-bold text-gray-200">
                  {item.quantity}
                </span>
                <button
                  onClick={() => handleQtyChange(item.id, item.quantity, 1)}
                  className="p-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Subtotal */}
              <div className="text-right pl-4">
                <p className="text-sm font-bold text-gray-200">
                  {t('currency')}{(item.price * item.quantity).toFixed(2)}
                </p>
              </div>

              {/* Remove button */}
              <button 
                onClick={() => handleRemove(item.id)}
                className="absolute top-2 right-2 text-gray-500 hover:text-red-500 transition-colors p-1"
                title="Remove item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary Card */}
        <div className="glass-card p-6 rounded-xl h-fit border border-gray-800/60 shadow-lg">
          <h2 className="text-lg font-bold text-gray-200 pb-4 border-b border-gray-850 mb-6">
            {t('orderSummary')}
          </h2>

          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between text-sm text-gray-400">
              <span>{i18n.language === 'ar' ? 'القطع المضافة' : 'Subtotal Items'}</span>
              <span>{items.reduce((sum, i) => sum + i.quantity, 0)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-400">
              <span>{i18n.language === 'ar' ? 'التوصيل' : 'Delivery Fee'}</span>
              <span className="text-green-500 font-semibold">
                {i18n.language === 'ar' ? 'مجانى' : 'FREE'}
              </span>
            </div>
            <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between font-bold text-gray-100">
              <span>{t('cartTotal')}</span>
              <span className="text-orange-500 text-xl">
                {t('currency')}{totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            className="w-full flex items-center justify-center gap-2 py-4.5 rounded-xl font-bold text-sm text-white glow-button cursor-pointer"
          >
            <span>{t('proceedToCheckout')}</span>
            {i18n.language === 'ar' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </div>

      </div>
    </div>
  );
}
