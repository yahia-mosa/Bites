import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { placeOrder } from '../store/ordersSlice';
import { CreditCard, Truck, AlertCircle, ShoppingBag, CheckCircle } from 'lucide-react';

export default function Checkout() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { items, totalAmount } = useSelector((state) => state.cart);
  const { loading, error, success, activeOrder } = useSelector((state) => state.orders);

  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' or 'Stripe'
  
  // Card Details State for Online Payment
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  
  const [validationError, setValidationError] = useState('');
  const [payingState, setPayingState] = useState(false);

  useEffect(() => {
    // If cart is empty, redirect to menu
    if (items.length === 0 && !success) {
      navigate('/');
    }
  }, [items, success, navigate]);

  useEffect(() => {
    if (success && activeOrder) {
      navigate(`/track?orderId=${activeOrder.id}`);
    }
  }, [success, activeOrder, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!address.trim()) {
      setValidationError(i18n.language === 'ar' ? 'عنوان التوصيل مطلوب.' : 'Delivery address is required.');
      return;
    }
    if (!phone.trim()) {
      setValidationError(i18n.language === 'ar' ? 'رقم الهاتف مطلوب.' : 'Phone number is required.');
      return;
    }

    const orderItems = items.map(item => ({
      productId: item.id,
      quantity: item.quantity
    }));

    if (paymentMethod === 'Stripe') {
      // Validate card details first
      if (cardNumber.replace(/\s/g, '').length < 16) {
        setValidationError(i18n.language === 'ar' ? 'رقم البطاقة غير صالح.' : 'Invalid card number.');
        return;
      }
      if (cardExpiry.length < 5) {
        setValidationError(i18n.language === 'ar' ? 'تاريخ الانتهاء غير صالح.' : 'Invalid expiry date.');
        return;
      }
      if (cardCvc.length < 3) {
        setValidationError(i18n.language === 'ar' ? 'رمز CVC غير صالح.' : 'Invalid CVC.');
        return;
      }

      setPayingState(true);

      try {
        // 1. Create PaymentIntent on Backend API
        const token = localStorage.getItem('token');
        const intentResponse = await fetch('http://localhost:5157/api/payments/create-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ amount: totalAmount, currency: 'usd' })
        });

        const intentData = await intentResponse.json();
        
        if (!intentResponse.ok) {
          throw new Error(intentData.message || 'Payment intent creation failed');
        }

        // 2. We simulate checking Stripe.js validation & authorization
        await new Promise(resolve => setTimeout(resolve, 1500)); // Network latency

        // 3. Place order with payment intent ID
        dispatch(placeOrder({
          paymentMethod: 'Stripe',
          address,
          phoneNumber: phone,
          stripePaymentIntentId: intentData.paymentIntentId,
          items: orderItems
        }));

      } catch (err) {
        setValidationError(err.message || 'Stripe payment initialization failed.');
      } finally {
        setPayingState(false);
      }
    } else {
      // Cash on Delivery
      dispatch(placeOrder({
        paymentMethod: 'COD',
        address,
        phoneNumber: phone,
        items: orderItems
      }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fadeIn">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-100 flex items-center gap-3 mb-8">
        <CheckCircle className="w-7 h-7 text-orange-500" />
        <span>{t('checkoutTitle')}</span>
      </h1>

      {(validationError || error) && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-900/30 text-red-400 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{validationError || error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-8">
        
        {/* Left column: Address and Payment options */}
        <div className="md:col-span-3 space-y-6">
          
          {/* Delivery Details Card */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800/60 shadow-lg">
            <h2 className="text-lg font-bold text-gray-200 mb-4 pb-2 border-b border-gray-850 flex items-center gap-2">
              <Truck className="w-5 h-5 text-orange-500" />
              <span>{i18n.language === 'ar' ? 'بيانات التوصيل' : 'Delivery details'}</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  {t('deliveryAddress')}
                </label>
                <textarea
                  rows="3"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-orange-500/50 transition-colors placeholder-gray-600 text-sm"
                  placeholder={i18n.language === 'ar' ? 'مثال: شارع التحرير، عمارة رقم 5، الدور الثالث' : 'e.g. 456 Main St, Apartment 3B, Cairo, Egypt'}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  {t('phoneNumber')}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-orange-500/50 transition-colors placeholder-gray-600 text-sm"
                  placeholder={i18n.language === 'ar' ? 'مثال: 0123456789' : 'e.g. +201012345678'}
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800/60 shadow-lg">
            <h2 className="text-lg font-bold text-gray-200 mb-4 pb-2 border-b border-gray-850 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-orange-500" />
              <span>{t('paymentMethod')}</span>
            </h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* COD Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-all ${
                  paymentMethod === 'COD'
                    ? 'bg-orange-500/10 border-orange-500 text-orange-400'
                    : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700'
                }`}
              >
                <Truck className="w-6 h-6" />
                <span className="text-xs font-bold">{t('cashOnDelivery')}</span>
              </button>

              {/* Stripe Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('Stripe')}
                className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-all ${
                  paymentMethod === 'Stripe'
                    ? 'bg-orange-500/10 border-orange-500 text-orange-400'
                    : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700'
                }`}
              >
                <CreditCard className="w-6 h-6" />
                <span className="text-xs font-bold">{t('stripePayment')}</span>
              </button>
            </div>

            {/* Simulated Stripe Card Fields */}
            {paymentMethod === 'Stripe' && (
              <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-4 animate-fadeIn">
                <p className="text-xs text-orange-500 font-semibold mb-2">
                  ⚡ Powered by Stripe.NET (Test Mode enabled)
                </p>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Card Number
                  </label>
                  <input
                    type="text"
                    maxLength="19"
                    value={cardNumber}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                      setCardNumber(v);
                    }}
                    placeholder="4242 4242 4242 4242"
                    className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-orange-500/40"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      maxLength="5"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, '');
                        if (v.length > 2) {
                          v = v.substring(0,2) + '/' + v.substring(2,4);
                        }
                        setCardExpiry(v);
                      }}
                      className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-orange-500/40"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      CVC
                    </label>
                    <input
                      type="password"
                      maxLength="3"
                      placeholder="123"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2 bg-gray-950 border border-gray-800 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-orange-500/40"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Order Total and Submit */}
        <div className="md:col-span-2">
          <div className="glass-card p-6 rounded-2xl border border-gray-800/60 sticky top-24 shadow-lg">
            <h2 className="text-lg font-bold text-gray-200 pb-4 border-b border-gray-850 mb-6 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-orange-500" />
              <span>{t('orderSummary')}</span>
            </h2>

            {/* Cart Items List */}
            <div className="space-y-3 mb-6 max-h-48 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-400 truncate max-w-[140px]">
                    {item.quantity} x {i18n.language === 'ar' ? item.nameAr : item.nameEn}
                  </span>
                  <span className="text-gray-300 font-medium">
                    {t('currency')}{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-gray-800 space-y-4 mb-6">
              <div className="flex justify-between font-bold text-gray-200 text-sm">
                <span>{t('cartTotal')}</span>
                <span className="text-orange-500 text-lg">
                  {t('currency')}{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || payingState}
              className="w-full flex items-center justify-center py-4 rounded-xl font-bold text-sm text-white glow-button cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading || payingState ? t('processing') : t('placeOrder')}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}
