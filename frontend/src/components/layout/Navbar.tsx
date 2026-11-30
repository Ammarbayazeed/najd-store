import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';

export const Navbar: React.FC = () => {
  const { toggleCart, getTotalItems } = useCartStore();
  const { user, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const totalItems = getTotalItems();

  return (
    <header className="header">
      <div className="header-inner">
        {/* الشعار الرسمي لعطور نجد */}
        <Link to="/" className="logo">
          <img src="/logo.png" alt="عطور نجد" className="logo-img" />
          <span className="logo-text">عطور نجد</span>
        </Link>

        {/* أزرار الحساب والسلة */}
        <div className="header-actions">
          {user ? (
            <div className="auth-user" style={{ display: 'flex' }}>
              <span className="user-greeting">
                مرحباً، {user.name.split(' ')[0]}
              </span>
              {isAdmin() && (
                <Link to="/admin/dashboard" className="auth-btn primary" style={{ textDecoration: 'none' }}>
                  لوحة الإدارة 🛡️
                </Link>
              )}
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="auth-btn danger-sm"
              >
                خروج
              </button>
            </div>
          ) : (
            <div className="auth-section">
              <Link to="/login" className="auth-btn primary" style={{ textDecoration: 'none' }}>
                تسجيل الدخول
              </Link>
            </div>
          )}

          {/* زر السلة الدائري */}
          <button
            onClick={toggleCart}
            className="cart-btn"
            aria-label="سلة المشتريات"
            type="button"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span className="cart-badge">{totalItems}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
