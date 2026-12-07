import React, { Suspense, lazy } from 'react';
import { Route, BrowserRouter as Router, Routes, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Loader from './components/common/Loader';
import GlobalLoadingOverlay from './components/common/GlobalLoadingOverlay';


// Lazy load public components
const Layout = lazy(() => import('./components/layout/Layout'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const ContentPage = lazy(() => import('./pages/ContentPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutForm = lazy(() => import('./components/CheckoutForm'));
const CheckoutAuth = lazy(() => import('./pages/CheckoutAuth'));
const Shipping = lazy(() => import('./pages/Shipping'));

// Lazy load admin components
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminTransactions = lazy(() => import('./pages/admin/AdminTransactions'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminAddProduct = lazy(() => import('./components/admin/AddProduct'));
const AdminCoupons = lazy(() => import('./pages/admin/Coupons'));
const AdminFeaturedProducts = lazy(() => import('./pages/admin/FeaturedProduct'));
const AdminBanners = lazy(() => import('./pages/admin/AdminBanners'));
const AdminManageProduct = lazy(() => import('./components/admin/ManageProduct'));
const AdminOrderDetails = lazy(() => import('./pages/admin/AdmiOrderDetails'));
const ProtectedRoute = lazy(() => import('./components/ProtectedRoute'));

// Other pages
const MyOrders = lazy(() => import('./pages/MyOrders'));
const OrderDetails = lazy(() => import('./pages/OrderDetails'));
const NotFoundPage = lazy(() => import('./pages/NotFound'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'));
const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));

const App: React.FC = () => {
    return (
        <>
            <GlobalLoadingOverlay />
            <ToastContainer position="bottom-center" autoClose={1500} hideProgressBar={true} closeOnClick />
            <div className="flex flex-col min-h-screen">
                <Router>
                    <Suspense fallback={<Loader />}>
                        <Routes>
                            {/* Public routes */}
                            <Route path="/" element={<Layout />}>
                                <Route index element={<HomePage />} />
                                <Route path="about" element={<Navigate to="/pages/about-us" replace />} />
                                <Route path="contact" element={<Navigate to="/pages/contact" replace />} />
                                <Route path="collections" element={<Navigate to="/pages/collections" replace />} />
                                <Route path="collections/:collectionHandle" element={<ProductsPage />} />
                                <Route path="products" element={<ProductsPage />} />
                                <Route path="category/:categorySlug" element={<ProductsPage />} />
                                <Route path="product/:productId" element={<ProductPage />} />
                                <Route path="search" element={<ProductsPage />} />
                                <Route path="shipping-policy" element={<ShippingPolicy />} />
                                <Route path="pages/shipping-policy" element={<ShippingPolicy />} />
                                <Route path="refund-policy" element={<RefundPolicy />} />
                                <Route path="pages/refund-policy" element={<RefundPolicy />} />
                                <Route path="pages/return-policy" element={<RefundPolicy />} />
                                <Route path="terms" element={<TermsAndConditions />} />
                                <Route path="pages/terms" element={<TermsAndConditions />} />
                                <Route path="pages/terms-and-conditions" element={<TermsAndConditions />} />
                                <Route path="privacy" element={<PrivacyPolicy />} />
                                <Route path="pages/privacy" element={<PrivacyPolicy />} />
                                <Route path="pages/privacy-policy" element={<PrivacyPolicy />} />
                                <Route path="pages/:pageHandle" element={<ContentPage />} />
                                <Route path="cart" element={<CartPage />} />
                                <Route path="my-orders" element={<MyOrders />} />
                                <Route path="/order/:id" element={<OrderDetails />} />
                            </Route>

                            <Route path="checkout-auth" element={<CheckoutAuth />} />
                            <Route path="shipping" element={<Shipping />} />
                            <Route path="checkout" element={<CheckoutForm />} />

                            {/* Admin Login - Public */}
                            <Route path="/admin/login" element={<AdminLogin />} />

                            {/* Protected Admin routes */}
                            <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                                <Route path="dashboard" element={<AdminDashboard />} />
                                <Route path="banners" element={<AdminBanners />} />
                                <Route path="products" element={<AdminProducts />} />
                                <Route path="featured" element={<AdminFeaturedProducts />} />
                                <Route path="products/new" element={<AdminAddProduct />} />
                                <Route path="products/:productId" element={<AdminManageProduct />} />
                                <Route path="customers" element={<AdminCustomers />} />
                                <Route path="transactions" element={<AdminTransactions />} />
                                <Route path="coupons" element={<AdminCoupons />} />
                                <Route path="orders" element={<AdminOrders />} />
                                <Route path="orders/:orderId" element={<AdminOrderDetails />} />
                            </Route>

                            {/* Fallback route */}
                            <Route path="*" element={<NotFoundPage />} />
                        </Routes>
                    </Suspense>
                </Router>
            </div>
        </>
    );
};

export default App;
