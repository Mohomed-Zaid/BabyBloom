import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { CartProvider } from './contexts/CartContext'
import { CustomerLayout } from './layouts/CustomerLayout'
import { AdminLayout } from './layouts/AdminLayout'
import { HomePage } from './pages/customer/HomePage'
import { ShopPage } from './pages/customer/ShopPage'
import { CategoryPage, CategoriesOverviewPage } from './pages/customer/CategoryPage'
import { ProductDetailPage } from './pages/customer/ProductDetailPage'
import { AboutPage } from './pages/customer/AboutPage'
import { ContactPage } from './pages/customer/ContactPage'
import { CartPage } from './pages/customer/CartPage'
import { CheckoutPage } from './pages/customer/CheckoutPage'
import { OrderConfirmationPage } from './pages/customer/OrderConfirmationPage'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { NotFoundPage } from './pages/NotFoundPage'

import { ScrollToTop } from './components/common/ScrollToTop'

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Customer Facing Storefront Routes */}
          <Route path="/" element={<CustomerLayout />}>
            <Route index element={<HomePage />} />
            <Route path="shop" element={<ShopPage />} />
            <Route path="categories" element={<CategoriesOverviewPage />} />
            <Route path="category/:slug" element={<CategoryPage />} />
            <Route path="product/:slug" element={<ProductDetailPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="not-found" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Admin Authentication Route (Standalone card without sidebar) */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Admin Protected Dashboard Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminDashboardPage />} />
            <Route path="categories" element={<AdminDashboardPage />} />
            <Route path="orders" element={<AdminDashboardPage />} />
            <Route path="customers" element={<AdminDashboardPage />} />
            <Route path="settings" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
