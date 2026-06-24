import { initReactI18next } from 'react-i18next';

// Define translations
const resources = {
  en: {
    translation: {
      appName: "Bites",
      tagline: "Premium Food, Delivered Instantly",
      home: "Home",
      cart: "Cart",
      myOrders: "My Orders",
      adminDashboard: "Admin Panel",
      login: "Login",
      register: "Register",
      logout: "Logout",
      categories: "Categories",
      all: "All",
      searchPlaceholder: "Search delicious dishes...",
      currency: "$",
      addToCart: "Add to Cart",
      outOfStock: "Out of Stock",
      cartTitle: "Your Shopping Cart",
      cartEmpty: "Your cart is empty. Let's add some delicious food!",
      cartTotal: "Total Amount",
      proceedToCheckout: "Proceed to Checkout",
      quantity: "Qty",
      checkoutTitle: "Checkout details",
      deliveryAddress: "Delivery Address",
      phoneNumber: "Phone Number",
      paymentMethod: "Payment Method",
      cashOnDelivery: "Cash on Delivery (COD)",
      stripePayment: "Online Payment (Stripe)",
      placeOrder: "Confirm Order",
      processing: "Processing...",
      orderSuccess: "Order placed successfully!",
      orderTracking: "Order Status & Tracking",
      orderId: "Order ID",
      orderDate: "Date",
      orderStatus: "Order Status",
      paymentStatus: "Payment Status",
      statusPending: "Pending",
      statusPreparing: "Preparing",
      statusOutForDelivery: "Out for Delivery",
      statusDelivered: "Delivered",
      statusCancelled: "Cancelled",
      paymentPending: "Pending",
      paymentPaid: "Paid",
      paymentFailed: "Failed",
      trackSteps: {
        placed: "Order Placed",
        preparing: "Preparing",
        delivery: "Out for Delivery",
        delivered: "Delivered"
      },
      authTitleLogin: "Login to Your Account",
      authTitleRegister: "Create a New Account",
      email: "Email Address",
      password: "Password",
      fullName: "Full Name",
      noAccount: "Don't have an account? Register here",
      hasAccount: "Already have an account? Login here",
      adminTitle: "Admin Dashboard",
      adminStats: "Quick Stats",
      adminTotalOrders: "Total Orders",
      adminTotalRevenue: "Total Revenue",
      adminManageProducts: "Manage Products",
      adminMonitorOrders: "Monitor Active Orders",
      addProduct: "Add New Product",
      editProduct: "Edit Product",
      delete: "Delete",
      save: "Save Changes",
      cancel: "Cancel",
      productNameEn: "Name (English)",
      productNameAr: "Name (Arabic)",
      productDescEn: "Description (English)",
      productDescAr: "Description (Arabic)",
      productPrice: "Price ($)",
      productImage: "Image URL",
      productCategory: "Category",
      productAvailable: "Available",
      statusAction: "Update Status",
      customerName: "Customer Name",
      orderSummary: "Summary",
      arabic: "العربية",
      english: "English"
    }
  },
  ar: {
    translation: {
      appName: "بايتس",
      tagline: "طعام فاخر، يوصلك فوراً",
      home: "الرئيسية",
      cart: "السلة",
      myOrders: "طلباتي",
      adminDashboard: "لوحة التحكم",
      login: "دخول",
      register: "تسجيل جديد",
      logout: "خروج",
      categories: "الأقسام",
      all: "الكل",
      searchPlaceholder: "ابحث عن أطباق لذيذة...",
      currency: "دولار",
      addToCart: "أضف للسلة",
      outOfStock: "نفذت الكمية",
      cartTitle: "سلة التسوق الخاصة بك",
      cartEmpty: "سلتك فارغة. دعنا نضف بعض الطعام اللذيذ!",
      cartTotal: "المبلغ الإجمالي",
      proceedToCheckout: "الذهاب للدفع",
      quantity: "الكمية",
      checkoutTitle: "تفاصيل الدفع والتوصيل",
      deliveryAddress: "عنوان التوصيل",
      phoneNumber: "رقم الهاتف",
      paymentMethod: "طريقة الدفع",
      cashOnDelivery: "الدفع عند الاستلام (COD)",
      stripePayment: "الدفع الإلكتروني (سترايب)",
      placeOrder: "تأكيد الطلب",
      processing: "جاري المعالجة...",
      orderSuccess: "تم تقديم الطلب بنجاح!",
      orderTracking: "حالة الطلب ومتابعته",
      orderId: "رقم الطلب",
      orderDate: "التاريخ",
      orderStatus: "حالة الطلب",
      paymentStatus: "حالة الدفع",
      statusPending: "معلق",
      statusPreparing: "قيد التحضير",
      statusOutForDelivery: "خارج للتوصيل",
      statusDelivered: "تم التوصيل",
      statusCancelled: "ملغي",
      paymentPending: "معلق",
      paymentPaid: "تم الدفع",
      paymentFailed: "فشل الدفع",
      trackSteps: {
        placed: "تم تقديم الطلب",
        preparing: "قيد التحضير",
        delivery: "خارج للتوصيل",
        delivered: "تم التوصيل"
      },
      authTitleLogin: "تسجيل الدخول إلى حسابك",
      authTitleRegister: "إنشاء حساب جديد",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      fullName: "الاسم الكامل",
      noAccount: "ليس لديك حساب؟ سجل الآن",
      hasAccount: "لديك حساب بالفعل؟ دخول",
      adminTitle: "لوحة تحكم المشرف",
      adminStats: "إحصائيات سريعة",
      adminTotalOrders: "إجمالي الطلبات",
      adminTotalRevenue: "إجمالي الإيرادات",
      adminManageProducts: "إدارة المنتجات",
      adminMonitorOrders: "مراقبة الطلبات النشطة",
      addProduct: "إضافة منتج جديد",
      editProduct: "تعديل المنتج",
      delete: "حذف",
      save: "حفظ التغييرات",
      cancel: "إلغاء",
      productNameEn: "الاسم (بالإنجليزي)",
      productNameAr: "الاسم (بالعربي)",
      productDescEn: "الوصف (بالإنجليزي)",
      productDescAr: "الوصف (بالعربي)",
      productPrice: "السعر ($)",
      productImage: "رابط الصورة",
      productCategory: "الفئة",
      productAvailable: "متاح",
      statusAction: "تحديث الحالة",
      customerName: "اسم العميل",
      orderSummary: "ملخص الطلب",
      arabic: "العربية",
      english: "English"
    }
  }
};

// Initialize i18next
import i18next from 'i18next';
i18next
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en', // Default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

// Handle text direction (LTR vs RTL) on load and change
const updateDirection = (lng) => {
  const dir = lng === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dir = dir;
  document.documentElement.lang = lng;
};

// Hook into changeLanguage to update HTML properties
const originalChangeLanguage = i18next.changeLanguage.bind(i18next);
i18next.changeLanguage = async (lng) => {
  localStorage.setItem('language', lng);
  updateDirection(lng);
  return originalChangeLanguage(lng);
};

// Initialize direction
updateDirection(i18next.language);

export default i18next;
