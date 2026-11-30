import React, { useEffect, useState } from 'react';
import { api, getFullImageUrl } from '../../services/api';
import { Order } from '../../types';
import toast from 'react-hot-toast';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('pageSize', '50');
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);

      const res = await api.get(`/orders?${params.toString()}`);
      if (res.data?.data) setOrders(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter]);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, {
        status: newStatus,
        adminNotes: 'تم تحديث الحالة من لوحة الإدارة',
      });
      toast.success(`تم تغيير حالة الطلب إلى: ${newStatus}`);
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus as any });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر تحديث الحالة');
    }
  };

  const handleConfirmPayment = async (orderId: number) => {
    try {
      await api.post(`/orders/${orderId}/confirm-payment`);
      toast.success('تم تأكيد استلام الدفع واعتماد الطلب!');
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, paymentStatus: 'Confirmed', status: 'Confirming' });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر تأكيد الدفع');
    }
  };

  const handleDeleteOrder = async (orderId: number, orderNum: string) => {
    if (!window.confirm(`هل أنت متأكد من مسح الطلب (${orderNum}) نهائياً؟`)) {
      return;
    }

    try {
      await api.delete(`/orders/${orderId}`);
      toast.success(`تم مسح الطلب (${orderNum}) بنجاح`);
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(null);
      }
      fetchOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر مسح الطلب');
    }
  };

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>إدارة الطلبات الواردة</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            متابعة طلبات العملاء وسندات التحويل البنكي وتحديث حالات الشحن
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="بحث برقم الطلب، العميل أو الجوال..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
          style={{ width: '280px', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)' }}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', background: '#fff', fontSize: '13px', fontWeight: 600 }}
        >
          <option value="">جميع الحالات</option>
          <option value="New">جديد (New)</option>
          <option value="Confirming">قيد التأكيد (Confirming)</option>
          <option value="Preparing">قيد التجهيز (Preparing)</option>
          <option value="OutForDelivery">خرج للتوصيل (OutForDelivery)</option>
          <option value="Completed">مكتمل (Completed)</option>
          <option value="Cancelled">ملغي (Cancelled)</option>
        </select>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>العميل والجوال</th>
              <th>المدينة</th>
              <th>المبلغ</th>
              <th>حالة الدفع</th>
              <th>سند التحويل</th>
              <th>حالة الطلب</th>
              <th>المندوب</th>
              <th>الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((ord) => (
              <tr key={ord.id}>
                <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--gold-dark)' }}>
                  {ord.orderNumber}
                </td>
                <td>
                  <strong>{ord.guestName || ord.customer?.name}</strong>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', direction: 'ltr', textAlign: 'right' }}>
                    {ord.guestPhone || ord.customer?.phone}
                  </div>
                </td>
                <td>{ord.city}</td>
                <td style={{ fontWeight: 800 }}>
                  {Number(ord.total).toLocaleString('ar-SA')} ريال
                </td>
                <td>
                  <span className={`stock-badge ${ord.paymentStatus === 'Confirmed' ? 'ok' : 'low'}`} style={{ fontSize: '11px' }}>
                    {ord.paymentStatus === 'Confirmed' ? 'مؤكد' : 'معلق'}
                  </span>
                  {ord.paymentMethod && (
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px', fontWeight: 700 }}>
                      {ord.paymentMethod}
                    </div>
                  )}
                </td>
                <td>
                  {ord.paymentProofUrl ? (
                    <a
                      href={getFullImageUrl(ord.paymentProofUrl)}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '12px' }}
                    >
                      📄 عرض السند
                    </a>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>لا يوجد</span>
                  )}
                </td>
                <td>
                  <select
                    value={ord.status}
                    onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '12px', fontWeight: 700 }}
                  >
                    <option value="New">جديد</option>
                    <option value="Confirming">قيد التأكيد</option>
                    <option value="Preparing">قيد التجهيز</option>
                    <option value="OutForDelivery">خرج للتوصيل</option>
                    <option value="Completed">مكتمل</option>
                    <option value="Cancelled">ملغي</option>
                  </select>
                </td>
                <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                  {ord.agentCode || '—'}
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="btn btn-sm btn-secondary"
                      type="button"
                    >
                      👁️ تفاصيل
                    </button>
                    <button
                      onClick={() => handleDeleteOrder(ord.id, ord.orderNumber)}
                      className="btn btn-sm btn-danger"
                      type="button"
                      title="مسح الطلب"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* نافذة فحص تفاصيل الطلب وسند الدفع */}
      {selectedOrder && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal" style={{ maxWidth: '540px' }}>
            <div className="modal-header">
              <h2>طلب رقم: {selectedOrder.orderNumber}</h2>
              <button className="close-btn" onClick={() => setSelectedOrder(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ background: 'var(--bg3)', padding: '14px', borderRadius: '8px', fontSize: '13px', lineHeight: 1.8, marginBottom: '14px' }}>
                <div><strong>العميل:</strong> {selectedOrder.guestName || selectedOrder.customer?.name}</div>
                <div><strong>الجوال:</strong> <span dir="ltr">{selectedOrder.guestPhone || selectedOrder.customer?.phone}</span></div>
                <div><strong>المدينة:</strong> {selectedOrder.city}</div>
                <div><strong>العنوان:</strong> {selectedOrder.address}</div>
                {selectedOrder.deliveryNotes && <div><strong>ملاحظات:</strong> {selectedOrder.deliveryNotes}</div>}
                <div><strong>طريقة التحويل:</strong> {selectedOrder.paymentMethod || 'العمقي'}</div>
                <div><strong>يوزر / كود المندوب:</strong> {selectedOrder.agentCode || 'شراء مباشر'}</div>
              </div>

              <div style={{ fontWeight: 800, marginBottom: '8px', color: 'var(--gold-dark)' }}>العطور المطلوبة:</div>
              <div style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '10px', marginBottom: '16px' }}>
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '4px 0' }}>
                    <span>{item.productName} × {item.quantity}</span>
                    <strong>{item.total.toLocaleString('ar-SA')} ريال</strong>
                  </div>
                ))}
              </div>

              {selectedOrder.paymentProofUrl && (
                <div style={{ border: '1px solid var(--border)', padding: '14px', borderRadius: '8px', textAlign: 'center', background: '#fff' }}>
                  <div style={{ fontWeight: 700, marginBottom: '8px', fontSize: '13px' }}>سند التحويل البنكي المرفوع:</div>
                  {selectedOrder.paymentProofUrl.toLowerCase().endsWith('.pdf') ? (
                    <a
                      href={getFullImageUrl(selectedOrder.paymentProofUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary"
                      style={{ display: 'inline-block', textDecoration: 'none' }}
                    >
                      فتح ملف السند (PDF)
                    </a>
                  ) : (
                    <img
                      src={getFullImageUrl(selectedOrder.paymentProofUrl)}
                      alt="سند التحويل"
                      style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'contain', borderRadius: '6px' }}
                    />
                  )}

                  {selectedOrder.paymentStatus !== 'Confirmed' && (
                    <button
                      onClick={() => handleConfirmPayment(selectedOrder.id)}
                      className="submit-btn"
                      style={{ marginTop: '12px' }}
                      type="button"
                    >
                      ✓ تأكيد استلام المبلغ البنكي
                    </button>
                  )}
                </div>
              )}

              <div style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>إجراءات إضافية على الطلب:</span>
                <button
                  type="button"
                  onClick={() => handleDeleteOrder(selectedOrder.id, selectedOrder.orderNumber)}
                  className="btn btn-sm btn-danger"
                  style={{ gap: '6px' }}
                >
                  🗑️ مسح الطلب نهائياً
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
