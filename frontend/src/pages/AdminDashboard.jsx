import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { fetchCategories, fetchProducts, createProduct, updateProduct, deleteProduct } from '../store/productsSlice';
import { fetchAdminOrders, updateOrderStatus, updateActiveOrder } from '../store/ordersSlice';
import { 
  BarChart3, Plus, Edit2, Trash2, Check, X, ShieldAlert,
  Coins, ClipboardList, Package, ExternalLink, RefreshCw 
} from 'lucide-react';
import signalrService from '../services/signalrService';

export default function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();

  const { products, categories } = useSelector((state) => state.products);
  const { adminOrders, loading: ordersLoading } = useSelector((state) => state.orders);
  const { token } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState('products'); // 'products' or 'orders'
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  
  // Product Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null); // null means "Add Mode"
  const [formData, setFormData] = useState({
    nameEn: '', nameAr: '',
    descriptionEn: '', descriptionAr: '',
    price: '', imageUrl: '',
    isAvailable: true, categoryId: ''
  });
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchProducts());
    dispatch(fetchAdminOrders());

    // Setup SignalR for real-time order updates
    let isMounted = true;

    const setupSignalR = async () => {
      if (!token) return;

      try {
        await signalrService.startConnection(token);
        if (isMounted) setConnectionStatus('connected');

        // Join admin group to receive all order updates
        await signalrService.joinAdminGroup();

        // Set up real-time update callback for new orders
        const handleOrderCreated = (newOrder) => {
          if (isMounted) {
            dispatch(updateActiveOrder(newOrder));
          }
        };

        // Set up real-time update callback for order status changes
        const handleOrderUpdated = (updatedOrder) => {
          if (isMounted) {
            dispatch(updateActiveOrder(updatedOrder));
          }
        };

        signalrService.onOrderCreated(handleOrderCreated);
        signalrService.onOrderUpdate(handleOrderUpdated);

        return () => {
          signalrService.removeAdminCallback(handleOrderCreated);
          signalrService.removeOrderCallback(handleOrderUpdated);
        };
      } catch (err) {
        console.error('SignalR setup error:', err);
        if (isMounted) setConnectionStatus('error');
      }
    };

    setupSignalR();

    return () => {
      isMounted = false;
      signalrService.leaveAdminGroup();
    };
  }, [dispatch, token]);

  // Statistics calculation
  const totalOrders = adminOrders.length;
  const totalRevenue = adminOrders
    .filter(o => o.paymentStatus === 'Paid' || o.orderStatus === 'Delivered')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const handleOpenAddModal = () => {
    setEditingProductId(null);
    setFormData({
      nameEn: '', nameAr: '',
      descriptionEn: '', descriptionAr: '',
      price: '', imageUrl: '',
      isAvailable: true, categoryId: categories[0]?.id || ''
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProductId(product.id);
    setFormData({
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      descriptionEn: product.descriptionEn,
      descriptionAr: product.descriptionAr,
      price: product.price.toString(),
      imageUrl: product.imageUrl,
      isAvailable: product.isAvailable,
      categoryId: product.categoryId.toString()
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const priceNum = parseFloat(formData.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setErrorMsg('Please enter a valid price greater than zero.');
      return;
    }
    if (!formData.categoryId) {
      setErrorMsg('Please select a category.');
      return;
    }

    const payload = {
      nameEn: formData.nameEn,
      nameAr: formData.nameAr,
      descriptionEn: formData.descriptionEn,
      descriptionAr: formData.descriptionAr,
      price: priceNum,
      imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
      isAvailable: formData.isAvailable,
      categoryId: parseInt(formData.categoryId)
    };

    setSubmitting(true);
    try {
      let result;
      if (editingProductId) {
        result = await dispatch(updateProduct({ id: editingProductId, productData: payload }));
      } else {
        result = await dispatch(createProduct(payload));
      }

      // Check if the thunk was rejected
      if (result.type.endsWith('/rejected')) {
        setErrorMsg(result.payload || 'An error occurred. Please try again.');
        setSubmitting(false);
        return;
      }

      // Success — re-fetch the full list from the server so DB and UI are in sync
      await dispatch(fetchProducts());
      setSuccessMsg(editingProductId ? 'Product updated successfully!' : 'Product added successfully!');
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccessMsg('');
      }, 1200);
    } catch (err) {
      setErrorMsg('Unexpected error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = (productId) => {
    if (window.confirm(i18n.language === 'ar' ? 'هل أنت متأكد من حذف هذا المنتج؟' : 'Are you sure you want to delete this product?')) {
      dispatch(deleteProduct(productId));
    }
  };

  const handleStatusChange = (orderId, newStatus) => {
    // Payment status update rule: if delivered, set paid.
    const paymentStatus = newStatus === 'Delivered' ? 'Paid' : undefined;
    dispatch(updateOrderStatus({ orderId, statusData: { orderStatus: newStatus, paymentStatus } }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-amber-500/10 text-amber-400 border border-amber-500/25';
      case 'Preparing': return 'bg-blue-500/10 text-blue-400 border border-blue-500/25';
      case 'OutForDelivery': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25';
      case 'Delivered': return 'bg-green-500/10 text-green-400 border border-green-500/25';
      case 'Cancelled': return 'bg-red-500/10 text-red-400 border border-red-500/25';
      default: return 'bg-gray-500/10 text-gray-400 border border-gray-500/25';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
      
      {/* Dashboard Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-100 flex items-center gap-2">
          <ShieldAlert className="w-7 h-7 text-red-500" />
          <span>{t('adminTitle')}</span>
        </h1>
        
        {/* Sync action */}
        <button
          onClick={() => {
            dispatch(fetchProducts());
            dispatch(fetchAdminOrders());
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-400 bg-gray-900 border border-gray-800 rounded-lg hover:text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync Data</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        
        <div className="glass-panel p-6 rounded-2xl border border-gray-800/80 shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-950/30 border border-orange-500/20 text-orange-500 flex items-center justify-center">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('adminTotalRevenue')}</p>
            <p className="text-2xl font-black text-gray-100 mt-1">{t('currency')}{totalRevenue.toFixed(2)}</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-gray-800/80 shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-950/30 border border-blue-500/20 text-blue-500 flex items-center justify-center">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('adminTotalOrders')}</p>
            <p className="text-2xl font-black text-gray-100 mt-1">{totalOrders}</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-gray-800/80 shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-950/30 border border-green-500/20 text-green-500 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('adminManageProducts')}</p>
            <p className="text-2xl font-black text-gray-100 mt-1">{products.length}</p>
          </div>
        </div>

      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-4 border-b border-gray-850 mb-8">
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-4 px-2 font-bold text-sm border-b-2 transition-all cursor-pointer ${
            activeTab === 'products' ? 'border-orange-500 text-orange-500' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          {t('adminManageProducts')}
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-4 px-2 font-bold text-sm border-b-2 transition-all cursor-pointer ${
            activeTab === 'orders' ? 'border-orange-500 text-orange-500' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          {t('adminMonitorOrders')}
        </button>
      </div>

      {/* Tab Contents: Products Management */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-300">Catalog Food Items</h2>
            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold text-white glow-button cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t('addProduct')}</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-850 bg-[#12131a]/60 shadow-xl">
            <table className="w-full text-left text-sm text-gray-400 border-collapse rtl:text-right">
              <thead className="bg-[#191b24] text-xs font-bold text-gray-300 uppercase tracking-wider border-b border-gray-850">
                <tr>
                  <th className="px-6 py-4.5">Item</th>
                  <th className="px-6 py-4.5">{t('productCategory')}</th>
                  <th className="px-6 py-4.5">{t('productPrice')}</th>
                  <th className="px-6 py-4.5">Status</th>
                  <th className="px-6 py-4.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-850/65">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-900/20 transition-colors">
                    {/* Item details */}
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img 
                        src={product.imageUrl} 
                        alt={product.nameEn}
                        className="w-10 h-10 object-cover rounded-lg bg-gray-900 flex-shrink-0"
                      />
                      <div>
                        <p className="font-bold text-gray-200 text-sm">
                          {i18n.language === 'ar' ? product.nameAr : product.nameEn}
                        </p>
                        <p className="text-[10px] text-gray-500 font-medium truncate max-w-[180px]">
                          {i18n.language === 'ar' ? product.descriptionAr : product.descriptionEn}
                        </p>
                      </div>
                    </td>

                    {/* Category name */}
                    <td className="px-6 py-4 text-xs font-semibold text-gray-400">
                      {product.category 
                        ? (i18n.language === 'ar' ? product.category.nameAr : product.category.nameEn)
                        : 'Uncategorized'
                      }
                    </td>

                    {/* Price */}
                    <td className="px-6 py-4 font-extrabold text-orange-500 text-sm">
                      {t('currency')}{product.price.toFixed(2)}
                    </td>

                    {/* Availability */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        product.isAvailable ? 'bg-green-950/20 text-green-400 border border-green-900/20' : 'bg-red-950/20 text-red-400 border border-red-900/20'
                      }`}>
                        {product.isAvailable ? 'Available' : 'Out of Stock'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => handleOpenEditModal(product)}
                          className="p-1.5 rounded-md hover:bg-gray-800 text-gray-400 hover:text-orange-400 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-1.5 rounded-md hover:bg-gray-850 text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Contents: Monitor Active Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-fadeIn">
          <h2 className="text-lg font-bold text-gray-300">Live Customer Orders</h2>
          
          {ordersLoading && adminOrders.length === 0 ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 rounded-full border-4 border-orange-500/20 border-t-orange-500 animate-spin"></div>
            </div>
          ) : adminOrders.length === 0 ? (
            <div className="text-center py-10 border border-gray-850 rounded-xl bg-gray-900/10">
              <p className="text-gray-500 text-sm">No orders recorded in the system yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-850 bg-[#12131a]/60 shadow-xl">
              <table className="w-full text-left text-sm text-gray-400 border-collapse rtl:text-right">
                <thead className="bg-[#191b24] text-xs font-bold text-gray-300 uppercase tracking-wider border-b border-gray-850">
                  <tr>
                    <th className="px-6 py-4">{t('orderId')}</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Order Items</th>
                    <th className="px-6 py-4">{t('cartTotal')}</th>
                    <th className="px-6 py-4">{t('paymentStatus')}</th>
                    <th className="px-6 py-4">{t('orderStatus')}</th>
                    <th className="px-6 py-4 text-center">Track</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-850/65">
                  {adminOrders.map((order) => {
                    return (
                      <tr key={order.id} className="hover:bg-gray-900/20 transition-colors">
                        {/* ID */}
                        <td className="px-6 py-4.5 font-semibold text-gray-300">
                          #{order.id}
                        </td>
                        
                        {/* Customer profile snippet */}
                        <td className="px-6 py-4.5">
                          <div className="text-xs">
                            <p className="font-bold text-gray-200">{order.userFullName}</p>
                            <p className="text-gray-500 font-mono mt-0.5">{order.phoneNumber}</p>
                            <p className="text-[10px] text-gray-500 truncate max-w-[150px] mt-0.5">{order.address}</p>
                          </div>
                        </td>

                        {/* Items list */}
                        <td className="px-6 py-4.5 text-xs text-gray-400 max-w-[180px] truncate">
                          {order.items.map(i => `${i.quantity}x ${i18n.language === 'ar' ? i.productNameAr : i.productNameEn}`).join(', ')}
                        </td>

                        {/* Total price */}
                        <td className="px-6 py-4.5 font-extrabold text-orange-500 text-sm">
                          {t('currency')}{order.totalAmount.toFixed(2)}
                        </td>

                        {/* Payment details */}
                        <td className="px-6 py-4.5 text-xs">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-gray-300 font-semibold">{order.paymentMethod}</span>
                            <span className={`w-fit px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                              order.paymentStatus === 'Paid' ? 'bg-green-950/20 text-green-400' : 'bg-amber-950/20 text-amber-400'
                            }`}>
                              {order.paymentStatus}
                            </span>
                          </div>
                        </td>

                        {/* Order status updates selection dropdown */}
                        <td className="px-6 py-4.5">
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold focus:outline-none bg-gray-950 border border-gray-800 ${getStatusColor(order.orderStatus)}`}
                          >
                            <option value="Pending" className="bg-gray-950 text-amber-500">Pending</option>
                            <option value="Preparing" className="bg-gray-950 text-blue-500">Preparing</option>
                            <option value="OutForDelivery" className="bg-gray-950 text-indigo-500">Out for Delivery</option>
                            <option value="Delivered" className="bg-gray-950 text-green-500">Delivered</option>
                            <option value="Cancelled" className="bg-gray-950 text-red-500">Cancelled</option>
                          </select>
                        </td>

                        {/* Tracking Link */}
                        <td className="px-6 py-4.5 text-center">
                          <a
                            href={`/track?orderId=${order.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex p-1.5 text-gray-500 hover:text-orange-400 hover:bg-orange-500/10 rounded-md transition-all"
                            title="Open Tracker"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Overlay Modal for Adding / Editing Products */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/80 backdrop-blur-sm p-4">
          <div className="glass-panel w-full max-w-xl rounded-2xl border border-gray-800/80 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-gray-100 mb-6 pb-2 border-b border-gray-850 flex items-center gap-1.5">
              <Package className="w-5 h-5 text-orange-500" />
              <span>{editingProductId ? t('editProduct') : t('addProduct')}</span>
            </h2>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-red-400 text-xs font-semibold flex items-center gap-2">
                <X className="w-3.5 h-3.5 flex-shrink-0" />{errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3 rounded-lg bg-green-950/20 border border-green-900/30 text-green-400 text-xs font-semibold flex items-center gap-2">
                <Check className="w-3.5 h-3.5 flex-shrink-0" />{successMsg}
              </div>
            )}

            <form onSubmit={handleModalSubmit} className="space-y-4 text-sm text-gray-300">
              
              {/* English/Arabic Names */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    {t('productNameEn')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nameEn}
                    onChange={(e) => setFormData({...formData, nameEn: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    {t('productNameAr')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nameAr}
                    onChange={(e) => setFormData({...formData, nameAr: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-500/50"
                  />
                </div>
              </div>

              {/* English/Arabic Descriptions */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  {t('productDescEn')} *
                </label>
                <textarea
                  rows="2"
                  required
                  value={formData.descriptionEn}
                  onChange={(e) => setFormData({...formData, descriptionEn: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  {t('productDescAr')} *
                </label>
                <textarea
                  rows="2"
                  required
                  value={formData.descriptionAr}
                  onChange={(e) => setFormData({...formData, descriptionAr: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-500/50"
                />
              </div>

              {/* Price / Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    {t('productPrice')} *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    {t('productCategory')} *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({...formData, categoryId: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-500/50"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>
                        {i18n.language === 'ar' ? c.nameAr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  {t('productImage')}
                </label>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-500/50"
                  placeholder="https://example.com/food.jpg"
                />
              </div>

              {/* Availability check */}
              <div className="flex items-center gap-2 py-2">
                <input
                  type="checkbox"
                  id="isAvailable"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData({...formData, isAvailable: e.target.checked})}
                  className="w-4 h-4 accent-orange-600 rounded"
                />
                <label htmlFor="isAvailable" className="text-xs font-semibold text-gray-300">
                  {t('productAvailable')}
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-850">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white bg-gray-900 border border-gray-800 cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white glow-button cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                      </svg>
                      Saving...
                    </>
                  ) : t('save')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
