import React, { useEffect, useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import toast from 'react-hot-toast';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();

  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  // إشعار المستخدم إذا انتهت صلاحية الجلسة
  useEffect(() => {
    if (searchParams.get('expired') === '1') {
      toast.error('انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً', { duration: 5000 });
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.success) {
        setAuth(res.data.token, res.data.user);
        toast.success('تم تسجيل الدخول بنجاح!');

        if (res.data.user.role === 'Admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/');
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'فشل تسجيل الدخول، تأكد من صحة البيانات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content" style={{ maxWidth: '440px', padding: '60px 20px' }}>
      <div
        style={{
          background: '#ffffff',
          border: '1px solid rgba(139,98,64,0.18)',
          borderRadius: 'var(--radius)',
          padding: '30px',
          boxShadow: 'var(--shadow)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <img src="/logo.png" alt="نجد" style={{ height: '70px', margin: '0 auto 10px', display: 'block' }} />
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--gold-dark)' }}>
            تسجيل الدخول
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            عطور نجد — فخامة العود وعبق الأصالة
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>البريد الإلكتروني *</label>
            <input
              type="email"
              required
              placeholder="example@atournajd.com"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>كلمة المرور *</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
            style={{ marginTop: '16px' }}
          >
            {loading ? 'جاري التحقق...' : 'دخول'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(139,98,64,0.1)' }}>
          <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>
            ← العودة للصفحة الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
};
