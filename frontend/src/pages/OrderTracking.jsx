import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchOrderById, clearActiveOrder, updateActiveOrder } from '../store/ordersSlice';
import { ShieldCheck, Truck, CookingPot, ShoppingBag, RefreshCw, ChevronRight, ChevronLeft } from 'lucide-react';
import signalrService from '../services/signalrService';

export default function OrderTracking() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  const { activeOrder, loading, error } = useSelector((state) => state.orders);
  const { token } = useSelector((state) => state.auth);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');

  useEffect(() => {
    let isMounted = true;

    const setupSignalR = async () => {
      if (!orderId || !token) return;

      try {
        // Initial fetch
        dispatch(fetchOrderById(orderId));

        // Start SignalR connection
        await signalrService.startConnection(token);
        if (isMounted) setConnectionStatus('connected');

        // Join order-specific group
        await signalrService.joinOrderGroup(orderId);

        // Set up real-time update callback
        const handleOrderUpdate = (updatedOrder) => {
          if (isMounted && updatedOrder.id === parseInt(orderId)) {
            dispatch(updateActiveOrder(updatedOrder));
          }
        };

        signalrService.onOrderUpdate(handleOrderUpdate);

        return () => {
          signalrService.removeOrderCallback(handleOrderUpdate);
        };
      } catch (err) {
        console.error('SignalR setup error:', err);
        if (isMounted) setConnectionStatus('error');
      }
    };

    setupSignalR();

    return () => {
      isMounted = false;
      if (orderId) {
        signalrService.leaveOrderGroup(orderId);
      }
      dispatch(clearActiveOrder());
    };
  }, [dispatch, orderId, token]);

  const handleRefresh = () => {
    if (orderId) {
      dispatch(fetchOrderById(orderId));
    }
  };

  // Helper to determine active step
  const getStepIndex = (status) => {
    switch (status) {
      case 'Pending': return 0;
      case 'Preparing': return 1;
      case 'OutForDelivery': return 2;
      case 'Delivered': return 3;
      case 'Cancelled': return -1;
      default: return 0;
    }
  };

  if (loading && !activeOrder) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 rounded-full border-4 border-orange-500/20 border-t-orange-500 animate-spin mb-4"></div>
        <p className="text-gray-400 text-sm">Loading tracker...</p>
      </div>
    );
  }

  if (error || !activeOrder) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center animate-fadeIn">
        <h2 className="text-xl font-bold text-gray-300 mb-2">Order Not Found</h2>
        <p className="text-gray-500 text-sm mb-6">We could not load details for order #{orderId}.</p>
        <Link to="/" className="px-5 py-2.5 rounded-xl font-bold text-sm text-white glow-button">
          {i18n.language === 'ar' ? 'الرجوع للرئيسية' : 'Go back Home'}
        </Link>
      </div>
    );
  }

  const currentStep = getStepIndex(activeOrder.orderStatus);
  const steps = [
    { label: t('trackSteps.placed'), icon: ShoppingBag, color: 'text-orange-500' },
    { label: t('trackSteps.preparing'), icon: CookingPot, color: 'text-amber-500' },
    { label: t('trackSteps.delivery'), icon: Truck, color: 'text-blue-500' },
    { label: t('trackSteps.delivered'), icon: ShieldCheck, color: 'text-green-500' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fadeIn">
      
      {/* Tracking Card Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold">{t('orderTracking')}</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-100 mt-1">
            {t('orderId')} <span className="text-orange-500 font-mono">#{activeOrder.id}</span>
          </h1>
        </div>
        
        {/* Refresh Status Action */}
        <button
          onClick={handleRefresh}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-gray-300 bg-gray-900 border border-gray-800 rounded-lg hover:text-orange-400 hover:border-orange-500/30 transition-all cursor-pointer shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{i18n.language === 'ar' ? 'تحديث الحالة' : 'Refresh Status'}</span>
        </button>
      </div>

      {activeOrder.orderStatus === 'Cancelled' ? (
        /* Cancelled State Card */
        <div className="mb-10 p-6 rounded-2xl bg-red-950/20 border border-red-900/30 text-center">
          <h2 className="text-lg font-bold text-red-400 mb-2">{t('statusCancelled')}</h2>
          <p className="text-sm text-gray-400">
            {i18n.language === 'ar' 
              ? 'نعتذر منك، لقد تم إلغاء هذا الطلب.'
              : 'Unfortunately, this order has been cancelled.'}
          </p>
        </div>
      ) : (
        /* Stepper UI Progress Tracker */
        <div className="glass-panel p-8 rounded-2xl border border-gray-800/60 shadow-lg mb-10">
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 md:gap-4">
            
            {/* Horizontal Line for Stepper (desktop only) */}
            <div className="absolute top-[28px] left-[5%] right-[5%] h-1 bg-gray-800 hidden md:block z-0">
              <div 
                className="h-full bg-gradient-to-r from-orange-500 to-green-500 transition-all duration-1000"
                style={{ width: `${(Math.max(0, currentStep) / (steps.length - 1)) * 100}%` }}
              ></div>
            </div>

            {steps.map((step, idx) => {
              const StepIcon = step.icon;
              const isCompleted = idx < currentStep;
              const isCurrent = idx === currentStep;
              const isPending = idx > currentStep;

              return (
                <div key={idx} className="flex flex-row md:flex-col items-center gap-4 md:gap-3 z-10 w-full md:w-auto relative">
                  
                  {/* Step Ring Icon */}
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all duration-500 shadow-md ${
                    isCompleted 
                      ? 'bg-orange-500 border-orange-500 text-white' 
                      : isCurrent 
                        ? 'bg-gray-900 border-orange-500 text-orange-500' 
                        : 'bg-gray-950 border-gray-800 text-gray-600'
                  }`}>
                    {isCurrent && (
                      <span className="absolute flex h-14 w-14 rounded-full border border-orange-500/50 pulse-dot pointer-events-none"></span>
                    )}
                    <StepIcon className="w-5 h-5" />
                  </div>
                  
                  {/* Step Label Text */}
                  <div className="text-left md:text-center">
                    <p className={`text-xs font-semibold uppercase tracking-wider ${
                      isCompleted 
                        ? 'text-gray-300' 
                        : isCurrent 
                          ? 'text-orange-500 font-extrabold' 
                          : 'text-gray-600'
                    }`}>
                      {step.label}
                    </p>
                  </div>

                </div>
              );
            })}

          </div>
        </div>
      )}

      {/* Details Section */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        
        {/* Left Column: Delivery address and Payment Info */}
        <div className="md:col-span-3 space-y-6">
          <div className="glass-card p-6 rounded-xl border border-gray-800/60 shadow-lg">
            <h3 className="font-bold text-gray-200 mb-4 pb-2 border-b border-gray-850">
              {i18n.language === 'ar' ? 'تفاصيل التوصيل' : 'Delivery details'}
            </h3>
            
            <div className="space-y-4 text-sm text-gray-400">
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{t('deliveryAddress')}</p>
                <p className="text-gray-200 leading-relaxed bg-gray-900/30 p-3 rounded-lg border border-gray-850">{activeOrder.address}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{t('phoneNumber')}</p>
                <p className="text-gray-200 font-mono">{activeOrder.phoneNumber}</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl border border-gray-800/60 shadow-lg">
            <h3 className="font-bold text-gray-200 mb-4 pb-2 border-b border-gray-850">
              {i18n.language === 'ar' ? 'تفاصيل الدفع' : 'Payment Information'}
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-400">
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{t('paymentMethod')}</p>
                <p className="text-gray-200 font-semibold">{activeOrder.paymentMethod === 'Stripe' ? t('stripePayment') : t('cashOnDelivery')}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{t('paymentStatus')}</p>
                <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                  activeOrder.paymentStatus === 'Paid' ? 'bg-green-950/20 text-green-400 border border-green-900/20' : 'bg-amber-950/20 text-amber-400 border border-amber-900/20'
                }`}>
                  {activeOrder.paymentStatus === 'Paid' ? t('paymentPaid') : t('paymentPending')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Ordered Items List & Totals */}
        <div className="md:col-span-2">
          <div className="glass-card p-6 rounded-xl border border-gray-800/60 shadow-lg">
            <h3 className="font-bold text-gray-200 mb-4 pb-2 border-b border-gray-850">
              {i18n.language === 'ar' ? 'الأصناف المطلوبة' : 'Items Ordered'}
            </h3>

            <div className="space-y-4 mb-6">
              {activeOrder.items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-900">
                    <img 
                      src={item.productImageUrl} 
                      alt={i18n.language === 'ar' ? item.productNameAr : item.productNameEn} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="text-xs font-bold text-gray-200 truncate">
                      {i18n.language === 'ar' ? item.productNameAr : item.productNameEn}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {item.quantity} x {t('currency')}{item.unitPrice.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0 text-xs font-bold text-gray-300">
                    {t('currency')}{(item.unitPrice * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-gray-800 flex items-center justify-between font-bold text-gray-250 text-sm">
              <span>{t('cartTotal')}</span>
              <span className="text-orange-500 text-lg">
                {t('currency')}{activeOrder.totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
