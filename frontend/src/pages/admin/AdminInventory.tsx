import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Product } from '../../types';
import toast from 'react-hot-toast';

export const AdminInventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [lowStockList, setLowStockList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // نافذة تعديل المخزون
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [newQty, setNewQty] = useState<number>(0);
  const [reason, setReason] = useState<string>('جرد مخزون يدوي');

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const [prodRes, lowRes] = await Promise.all([
        api.get('/products?pageSize=100'),
        api.get('/inventory/low-stock'),
      ]);
      if (prodRes.data?.data) setProducts(prodRes.data.data);
      if (lowRes.data?.data) setLowStockList(lowRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const openAdjust = (p: Product) => {
    setAdjustingProduct(p);
    setNewQty(p.inventory?.currentQty ?? 0);
    setReason('جرد مخزون يدوي');
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingProduct) return;

    try {
      await api.patch(`/inventory/${adjustingProduct.id}/adjust`, {
        newQty,
        reason,
      });
      toast.success(`تم تحديث مخزون «${adjustingProduct.name}» إلى ${newQty} قطعة`);
      setAdjustingProduct(null);
      fetchInventory();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر تعديل المخزون');
    }
  };

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>إدارة المخزون الفعلي</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            مراقبة كميات المستودع الحية وتعديل الأرصدة وتسجيل حركات البيع والإلغاء
          </p>
        </div>
      </div>

      {lowStockList.length > 0 && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '20px', color: '#991b1b' }}>
          <strong>⚠️ تنبيه انخفاض المخزون:</strong> يوجد {lowStockList.length} منتجات انخفضت كمياتها عن الحد الأدنى:
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
            {lowStockList.map((item) => (
              <span key={item.id} style={{ background: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 700, border: '1px solid #fca5a5' }}>
                {item.product?.name}: متبقي {item.currentQty} فقط
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>كود المنتج</th>
              <th>اسم العطر</th>
              <th>القسم</th>
              <th>الكمية المتوفرة</th>
              <th>حد التنبيه</th>
              <th>حالة المخزون</th>
              <th>الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const current = p.inventory?.currentQty ?? 0;
              const threshold = p.inventory?.lowStockThreshold ?? 5;
              const isLow = current <= threshold;

              return (
                <tr key={p.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>#{p.id}</td>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ color: 'var(--text-muted)' }}>{p.category?.name}</td>
                  <td style={{ fontWeight: 800, fontSize: '15px' }}>{current} قطعة</td>
                  <td>{threshold}</td>
                  <td>
                    <span className={`stock-badge ${current <= 0 ? 'low' : isLow ? 'orange' : 'ok'}`}>
                      {current <= 0 ? 'نفد' : isLow ? 'منخفض' : 'متوفر'}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => openAdjust(p)} className="btn btn-sm btn-secondary" type="button">
                      ✏️ تعديل الكمية
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {adjustingProduct && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h2>تعديل مخزون: {adjustingProduct.name}</h2>
              <button className="close-btn" onClick={() => setAdjustingProduct(null)}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleAdjustSubmit}>
                <div className="form-group">
                  <label>الكمية الجديدة في المستودع *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newQty}
                    onChange={(e) => setNewQty(parseInt(e.target.value, 10) || 0)}
                  />
                </div>
                <div className="form-group">
                  <label>سبب التعديل (لتدوينه في السجل الرقابي) *</label>
                  <input
                    type="text"
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
                <button type="submit" className="submit-btn" style={{ marginTop: '14px' }}>
                  تحديث المخزون
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
