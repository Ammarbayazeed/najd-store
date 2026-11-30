import React, { useEffect, useState } from 'react';
import { Product } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { api } from '../services/api';
import { useReferral } from '../hooks/useReferral';

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { agentCode, agentName } = useReferral();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await api.get('/products?pageSize=24');
        if (res.data?.data) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching products', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <>
      {/* إشعار إحالة المندوب التسويقي إن وجد */}
      {agentCode && (
        <div
          style={{
            background: 'rgba(139,98,64,0.12)',
            borderBottom: '1px solid rgba(139,98,64,0.3)',
            padding: '10px 20px',
            textAlign: 'center',
            fontSize: '13px',
            fontWeight: 700,
            color: 'var(--gold-dark)',
          }}
        >
          ✨ تم تفعيل إحالة المندوب المعتمد: {agentName || agentCode} (رمز الإحالة: {agentCode})
        </div>
      )}

      {/* قسم الترحيب الرئيسي الهادئ والفاخر */}
      <section className="hero">
        <div className="hero-content">
          <img src="/logo.png" alt="نجد — عالم العطور" className="hero-logo" />
          <h1>عطور نجد الفاخرة</h1>
          <p>أرقى العطور العربية الأصيلة ودهن العود المعتق، تُرسل إلى باب بيتك</p>
          <div className="hero-badges">
            <span className="hero-badge">✨ عطور أصلية 100%</span>
            <span className="hero-badge">🚚 توصيل سريع ومضمون</span>
            <span className="hero-badge">💳 الدفع عبر العمقي والكريمي</span>
          </div>
        </div>
      </section>

      {/* قسم عرض المنتجات المباشر */}
      <main className="main-content">
        <h2 className="section-title">منتجاتنا</h2>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>جاري تحميل تشكيلة العطور...</p>
          </div>
        ) : products.length > 0 ? (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
              لا توجد منتجات معروضة حالياً
            </p>
            <p style={{ fontSize: '13px' }}>
              يمكن لمدير المتجر إضافة المنتجات وتعديل الأسعار من لوحة الإدارة.
            </p>
          </div>
        )}
      </main>
    </>
  );
};
