import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layouts
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartSidebar } from './components/layout/CartSidebar';
import { WhatsAppButton } from './components/common/WhatsAppButton';
import { AdminLayout } from './pages/admin/AdminLayout';

// Public Pages
import { HomePage } from './pages/HomePage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { LoginPage } from './pages/LoginPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminInventory } from './pages/admin/AdminInventory';
import { AdminAgents } from './pages/admin/AdminAgents';
import { AdminExport } from './pages/admin/AdminExport';
import { AdminSettings } from './pages/admin/AdminSettings';

// غلاف الصفحات العامة
const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <Navbar />
    <main style={{ flex: 1 }}>{children}</main>
    <Footer />
    {/* لوحة السلة المنبثقة من الجانب */}
    <CartSidebar />
    {/* زر التواصل السريع عبر واتساب */}
    <WhatsAppButton phone="967737776994" />
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      {/* إشعارات Toast */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            fontFamily: 'Cairo, sans-serif',
            direction: 'rtl',
            borderRadius: '8px',
            border: '1px solid rgba(139,98,64,0.3)',
            backgroundColor: '#ffffff',
            color: '#4a3728',
            fontSize: '14px',
            fontWeight: '700',
          },
        }}
      />

      <Routes>
        {/* المتجر الرئيسي والصفحات */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <HomePage />
            </PublicLayout>
          }
        />
        <Route
          path="/checkout"
          element={
            <PublicLayout>
              <CheckoutPage />
            </PublicLayout>
          }
        />
        <Route
          path="/order-success/:id"
          element={
            <PublicLayout>
              <OrderSuccessPage />
            </PublicLayout>
          }
        />
        <Route
          path="/login"
          element={
            <PublicLayout>
              <LoginPage />
            </PublicLayout>
          }
        />

        {/* لوحة تحكم الإدارة */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="agents" element={<AdminAgents />} />
          <Route path="export" element={<AdminExport />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* أي مسار آخر يتم توجيهه للرئيسية */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
