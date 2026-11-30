import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';

export const AdminLayout: React.FC = () => {
  const { user, logout, isAdmin } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // إغلاق القائمة الجانبية تلقائياً عند تغيير الصفحة في الجوال
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  if (!user || !isAdmin()) {
    navigate('/login');
    return null;
  }

  const navItems = [
    { to: '/admin/dashboard', label: 'لوحة التحكم', icon: '📊' },
    { to: '/admin/products', label: 'إدارة المنتجات', icon: '🧴' },
    { to: '/admin/categories', label: 'أقسام العطور', icon: '📁' },
    { to: '/admin/orders', label: 'إدارة الطلبات', icon: '📦' },
    { to: '/admin/inventory', label: 'إدارة المخزون', icon: '🏷️' },
    { to: '/admin/agents', label: 'المندوبون والإحالات', icon: '👥' },
    { to: '/admin/export', label: 'تصدير إكسل Excel', icon: '📑' },
    { to: '/admin/settings', label: 'إعدادات البنك والمتجر', icon: '⚙️' },
  ];

  return (
    <div className="admin-layout">
      {/* شريط علوي مخصص للجوال والأجهزة اللوحية فقط (مخفي تماماً على اللابتوب) */}
      <header className="admin-mobile-header">
        <button
          type="button"
          className="admin-menu-toggle"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="فتح القائمة"
        >
          ☰
        </button>
        <div className="admin-mobile-brand">
          <img src="/logo-gold.png" alt="نجد" />
          <span>لوحة إدارة نجد</span>
        </div>
        <Link to="/" className="admin-mobile-store-link">
          المتجر
        </Link>
      </header>

      {/* خلفية معتمة عند فتح القائمة في الجوال */}
      <div
        className={`admin-sidebar-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* القائمة الجانبية الفاخرة للوحة الإدارة */}
      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <img src="/logo-gold.png" alt="نجد" className="sidebar-brand-logo" />
          <div className="sidebar-brand-text">
            <span className="brand-title">مـتـجـر نـجـد</span>
            <span className="brand-subtitle">لوحة التحكم الإدارية</span>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="إغلاق القائمة"
          >
            ✕
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-item ${active ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <Link to="/" target="_blank" style={{ display: 'block', marginBottom: '10px' }}>
            ← الذهاب للمتجر
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--danger)',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 700,
              padding: 0,
            }}
          >
            تسجيل الخروج ✕
          </button>
        </div>
      </aside>

      {/* منطقة المحتوى الإداري */}
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};
