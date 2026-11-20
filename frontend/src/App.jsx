import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';

import { CartProvider } from './context/CartContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

import PublicLayout from './components/PublicLayout.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import RouteLoader from './components/RouteLoader.jsx';
import RequireAuth from './admin/RequireAuth.jsx';

// Carga diferida: el panel no pesa en la visita publica y viceversa.
const Home = lazy(() => import('./pages/Home.jsx'));
const Shop = lazy(() => import('./pages/Shop.jsx'));
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));
const CartPage = lazy(() => import('./pages/CartPage.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const AdminLogin = lazy(() => import('./admin/Login.jsx'));
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard.jsx'));
const AdminProducts = lazy(() => import('./admin/pages/Products.jsx'));
const AdminProductForm = lazy(() => import('./admin/pages/ProductForm.jsx'));
const AdminCategories = lazy(() => import('./admin/pages/Categories.jsx'));
const AdminPlans = lazy(() => import('./admin/pages/Plans.jsx'));
const AdminAnnouncements = lazy(() => import('./admin/pages/Announcements.jsx'));
const AdminTestimonials = lazy(() => import('./admin/pages/Testimonials.jsx'));
const AdminOrders = lazy(() => import('./admin/pages/Orders.jsx'));
const AdminSettings = lazy(() => import('./admin/pages/Settings.jsx'));
const AdminAccount = lazy(() => import('./admin/pages/Account.jsx'));

export default function App() {
  return (
    <AuthProvider>
      <SiteProvider>
        <CartProvider>
          <ScrollToTop />
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/tienda" element={<Shop />} />
                <Route path="/tienda/:slug" element={<ProductDetail />} />
                <Route path="/carrito" element={<CartPage />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <RequireAuth>
                    <AdminLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="productos" element={<AdminProducts />} />
                <Route path="productos/nuevo" element={<AdminProductForm />} />
                <Route path="productos/:id" element={<AdminProductForm />} />
                <Route path="categorias" element={<AdminCategories />} />
                <Route path="planes" element={<AdminPlans />} />
                <Route path="novedades" element={<AdminAnnouncements />} />
                <Route path="testimonios" element={<AdminTestimonials />} />
                <Route path="pedidos" element={<AdminOrders />} />
                <Route path="ajustes" element={<AdminSettings />} />
                <Route path="cuenta" element={<AdminAccount />} />
              </Route>
            </Routes>
          </Suspense>
        </CartProvider>
      </SiteProvider>
    </AuthProvider>
  );
}
