import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { fetchCategories, fetchProducts } from '../store/productsSlice';
import { addToCart } from '../store/cartSlice';
import { Search, UtensilsCrossed, Plus, Sparkles, Check } from 'lucide-react';

export default function Home() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  
  const { products, categories, loading } = useSelector((state) => state.products);
  
  const [selectedCategory, setSelectedCategory] = useState(null); // null means "All"
  const [searchTerm, setSearchTerm] = useState('');
  const [addedItemNotifications, setAddedItemNotifications] = useState({}); // { productId: true }

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchProducts(selectedCategory));
  }, [dispatch, selectedCategory]);

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const handleAddToCart = (product) => {
    dispatch(addToCart({ product, quantity: 1 }));
    
    // Set temp notification
    setAddedItemNotifications(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItemNotifications(prev => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  // Client-side search filtering
  const filteredProducts = products.filter(product => {
    const name = i18n.language === 'ar' ? product.nameAr : product.nameEn;
    const desc = i18n.language === 'ar' ? product.descriptionAr : product.descriptionEn;
    const query = searchTerm.toLowerCase();
    return name.toLowerCase().includes(query) || desc.toLowerCase().includes(query);
  });

  return (
    <div className="pb-16 animate-fadeIn">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4 sm:px-6 lg:px-8 mb-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(249,115,22,0.15),transparent_50%)]"></div>
        <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full bg-orange-600/10 blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-950/30 border border-orange-500/20 text-orange-500 text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('tagline')}</span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight mb-6 leading-tight max-w-4xl mx-auto">
            {i18n.language === 'en' ? (
              <>
                Savor the Best Bites from{' '}
                <span className="bg-gradient-to-r from-orange-500 to-amber-400 bg-clip-text text-transparent">Bites</span>
              </>
            ) : (
              <>
                تذوّق أفضل الأطباق مع{' '}
                <span className="bg-gradient-to-r from-orange-500 to-amber-400 bg-clip-text text-transparent">بايتس</span>
              </>
            )}
          </h1>
          
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            {i18n.language === 'en' 
              ? "Order delicious meals from top categories prepared by professional chefs. Fresh, hot, and delivered in record time."
              : "اطلب وجبات لذيذة من أفضل الفئات المحضرة من قبل طهاة محترفين. طازجة، ساخنة، وتصلك في وقت قياسي."
            }
          </p>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto relative shadow-2xl rounded-2xl">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-500 rtl:left-auto rtl:right-4">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-12 py-4 bg-gray-900 border border-gray-800 text-white rounded-2xl focus:outline-none focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20 transition-all placeholder-gray-500 text-base shadow-inner rtl:pl-12 rtl:pr-12"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-4 flex items-center text-gray-500 hover:text-orange-400 transition-colors rtl:right-auto rtl:left-4"
                aria-label="Clear search"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Categories Selector */}
        <div className="mb-12">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-100 flex items-center gap-2 mb-6">
            <UtensilsCrossed className="w-5 h-5 text-orange-500" />
            <span>{t('categories')}</span>
          </h2>
          
          <div className="flex gap-3 overflow-x-auto pb-4 scroll-smooth">
            <button
              onClick={() => handleCategorySelect(null)}
              className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === null
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20 scale-105'
                  : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
              }`}
            >
              {t('all')}
            </button>
            
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategorySelect(category.id)}
                className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === category.id
                    ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20 scale-105'
                    : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
                }`}
              >
                {i18n.language === 'ar' ? category.nameAr : category.nameEn}
              </button>
            ))}
          </div>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 rounded-full border-4 border-orange-500/20 border-t-orange-500 animate-spin mb-4"></div>
            <p className="text-gray-400 text-sm">Loading gourmet menu...</p>
          </div>
        ) : (
          /* Products Grid */
          <>
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-gray-900/35 border border-gray-800/40 rounded-2xl max-w-lg mx-auto">
                <UtensilsCrossed className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-300 mb-1">No items found</h3>
                <p className="text-gray-500 text-sm">Try searching for something else or changing categories.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map((product) => {
                  const isNotificationVisible = addedItemNotifications[product.id];
                  
                  return (
                    <div 
                      key={product.id}
                      className="glass-card rounded-2xl overflow-hidden flex flex-col group shadow-lg"
                    >
                      {/* Product Image */}
                      <div className="relative h-56 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent opacity-60 z-10"></div>
                        <img 
                          src={product.imageUrl} 
                          alt={i18n.language === 'ar' ? product.nameAr : product.nameEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        
                        {/* Category tag */}
                        {product.category && (
                          <span className="absolute top-4 left-4 z-20 px-2.5 py-1 text-xs font-semibold text-orange-400 bg-orange-950/60 border border-orange-500/20 rounded-md backdrop-blur-md rtl:left-auto rtl:right-4">
                            {i18n.language === 'ar' ? product.category.nameAr : product.category.nameEn}
                          </span>
                        )}
                        
                        {/* Price Tag */}
                        <div className="absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-lg bg-orange-600 text-white font-extrabold text-base shadow-md rtl:right-auto rtl:left-4">
                          {t('currency')}{product.price.toFixed(2)}
                        </div>
                      </div>

                      {/* Info Body */}
                      <div className="p-6 flex flex-col flex-grow">
                        <h3 className="text-lg font-bold text-gray-100 group-hover:text-orange-400 transition-colors mb-2">
                          {i18n.language === 'ar' ? product.nameAr : product.nameEn}
                        </h3>
                        <p className="text-sm text-gray-400 leading-relaxed mb-6 flex-grow line-clamp-3">
                          {i18n.language === 'ar' ? product.descriptionAr : product.descriptionEn}
                        </p>

                        {/* Action buttons */}
                        <div className="mt-auto">
                          {product.isAvailable ? (
                            <button
                              onClick={() => handleAddToCart(product)}
                              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all duration-300 cursor-pointer ${
                                isNotificationVisible
                                  ? 'bg-green-600 text-white shadow-lg shadow-green-600/20'
                                  : 'glow-button text-white'
                              }`}
                              disabled={isNotificationVisible}
                            >
                              {isNotificationVisible ? (
                                <>
                                  <Check className="w-4 h-4" />
                                  <span>{t('orderSuccess')}</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-4 h-4" />
                                  <span>{t('addToCart')}</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <button
                              className="w-full py-3.5 rounded-xl font-bold text-sm bg-gray-800 text-gray-500 border border-gray-700/50 cursor-not-allowed"
                              disabled
                            >
                              {t('outOfStock')}
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
