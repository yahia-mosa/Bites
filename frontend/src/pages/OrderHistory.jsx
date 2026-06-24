import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchMyOrders } from '../store/ordersSlice';
import { ClipboardList, ExternalLink, Calendar, CreditCard, Clock } from 'lucide-react';

export default function OrderHistory() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();

  const { orders, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'Preparing': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'OutForDelivery': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      case 'Delivered': return 'bg-green-500/10 text-green-400 border border-green-500/20';
      case 'Cancelled': return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'Pending': return t('statusPending');
      case 'Preparing': return t('statusPreparing');
      case 'OutForDelivery': return t('statusOutForDelivery');
      case 'Delivered': return t('statusDelivered');
      case 'Cancelled': return t('statusCancelled');
      default: return status;
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 max-w-7xl mx-auto">
        <div className="w-12 h-12 rounded-full border-4 border-orange-500/20 border-t-orange-500 animate-spin mb-4"></div>
        <p className="text-gray-400 text-sm">Fetching your gourmet history...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-fadeIn">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-100 flex items-center gap-3 mb-8">
        <ClipboardList className="w-7 h-7 text-orange-500" />
        <span>{t('myOrders')}</span>
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-gray-900/30 border border-gray-800/40 rounded-2xl max-w-lg mx-auto">
          <ClipboardList className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-300 mb-1">No orders yet</h3>
          <p className="text-gray-500 text-sm mb-6">Your order history will appear here once you place an order.</p>
          <Link to="/" className="px-5 py-2.5 rounded-xl font-bold text-sm text-white glow-button inline-block">
            {i18n.language === 'ar' ? 'اطلب الآن' : 'Order Now'}
          </Link>
        </div>
      ) : (
        /* Orders list */
        <div className="overflow-x-auto rounded-2xl border border-gray-850 bg-[#12131a]/60 shadow-xl">
          <table className="w-full text-left text-sm text-gray-400 border-collapse rtl:text-right">
            <thead className="bg-[#191b24] text-xs font-bold text-gray-300 uppercase tracking-wider border-b border-gray-850">
              <tr>
                <th className="px-6 py-4.5">{t('orderId')}</th>
                <th className="px-6 py-4.5">{t('orderDate')}</th>
                <th className="px-6 py-4.5">{i18n.language === 'ar' ? 'القطع' : 'Items'}</th>
                <th className="px-6 py-4.5">{t('cartTotal')}</th>
                <th className="px-6 py-4.5">{t('paymentMethod')}</th>
                <th className="px-6 py-4.5">{t('orderStatus')}</th>
                <th className="px-6 py-4.5 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-850/65">
              {orders.map((order) => {
                const formattedDate = new Date(order.orderDate).toLocaleDateString(
                  i18n.language === 'ar' ? 'ar-EG' : 'en-US',
                  { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
                );

                return (
                  <tr key={order.id} className="hover:bg-gray-900/25 transition-colors">
                    {/* Order ID */}
                    <td className="px-6 py-4.5 font-semibold text-gray-200">
                      #{order.id}
                    </td>

                    {/* Order Date */}
                    <td className="px-6 py-4.5 font-medium text-gray-300 text-xs sm:text-sm">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-orange-500/80" />
                        <span>{formattedDate}</span>
                      </div>
                    </td>

                    {/* Items snippet */}
                    <td className="px-6 py-4.5 text-xs text-gray-400 max-w-[200px] truncate">
                      {order.items.map(item => `${item.quantity}x ${i18n.language === 'ar' ? item.productNameAr : item.productNameEn}`).join(', ')}
                    </td>

                    {/* Total Amount */}
                    <td className="px-6 py-4.5 font-extrabold text-orange-500 text-sm">
                      {t('currency')}{order.totalAmount.toFixed(2)}
                    </td>

                    {/* Payment status / method */}
                    <td className="px-6 py-4.5 text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-gray-300">
                          {order.paymentMethod === 'Stripe' ? t('stripePayment') : t('cashOnDelivery')}
                        </span>
                        <span className={`w-fit text-[10px] px-1.5 py-0.5 rounded font-bold ${
                          order.paymentStatus === 'Paid' ? 'bg-green-950/20 text-green-400' : 'bg-amber-950/20 text-amber-400'
                        }`}>
                          {order.paymentStatus === 'Paid' ? t('paymentPaid') : t('paymentPending')}
                        </span>
                      </div>
                    </td>

                    {/* Order status tag */}
                    <td className="px-6 py-4.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(order.orderStatus)}`}>
                        {getStatusText(order.orderStatus)}
                      </span>
                    </td>

                    {/* Tracking link */}
                    <td className="px-6 py-4.5 text-center">
                      <Link 
                        to={`/track?orderId=${order.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-orange-400 hover:text-orange-300 transition-colors bg-orange-500/10 hover:bg-orange-500/20 px-3 py-1.5 rounded-lg border border-orange-500/20 cursor-pointer"
                      >
                        <span>{i18n.language === 'ar' ? 'تتبع' : 'Track'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
