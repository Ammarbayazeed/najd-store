import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Order } from '../../types';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSales: 0,
    pendingPayments: 0,
    lowStockCount: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [ordersRes, lowStockRes] = await Promise.all([
          api.get('/orders?pageSize=10'),
          api.get('/inventory/low-stock'),
        ]);

        if (ordersRes.data?.data) {
          const ords: Order[] = ordersRes.data.data;
          setRecentOrders(ords);

          const total = ordersRes.data.pagination?.total || ords.length;
          const sales = ords
            .filter((o) => o.status === 'Completed')
            .reduce((sum, o) => sum + o.total, 0);
          const pending = ords.filter(
            (o) => o.paymentStatus === 'UnderReview' || o.paymentStatus === 'Pending'
          ).length;

          setStats((prev) => ({
            ...prev,
            totalOrders: total,
            totalSales: sales,
            pendingPayments: pending,
          }));
        }

        if (lowStockRes.data?.data) {
          setStats((prev) => ({
            ...prev,
            lowStockCount: lowStockRes.data.data.length,
          }));
        }
      } catch (err) {
        console.error('Error fetching admin dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div>
      <h1 className="page-title">لوحة التحكم</h1>

      {/* بطاقات الإحصائيات الأربع الفاخرة */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalOrders}</span>
            <span className="stat-label">إجمالي الطلبات</span>
          </div>
        </div>

        <div className="stat-card orange">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <span className="stat-value">{stats.pendingPayments}</span>
            <span className="stat-label">طلبات بانتظار المراجعة</span>
          </div>
        </div>

        <div className="stat-card green">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <span className="stat-value">{Number(stats.totalSales).toLocaleString('ar-SA')}</span>
            <span className="stat-label">إجمالي الإيرادات (ريال)</span>
          </div>
        </div>

        <div className="stat-card red">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <span className="stat-value">{stats.lowStockCount}</span>
            <span className="stat-label">منتجات مخزون منخفض</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px', marginBottom: '16px' }}>
        <h2 className="section-title" style={{ margin: 0 }}>آخر الطلبات المسجلة</h2>
        <Link to="/admin/orders" style={{ color: 'var(--gold)', textDecoration: 'none', fontWeight: 700, fontSize: '13px' }}>
          عرض كل الطلبات ←
        </Link>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>العميل</th>
              <th>المدينة</th>
              <th>الإجمالي</th>
              <th>حالة الطلب</th>
              <th>حالة الدفع</th>
              <th>المندوب</th>
              <th>التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.length > 0 ? (
              recentOrders.map((ord) => (
                <tr key={ord.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--gold-dark)' }}>
                    {ord.orderNumber}
                  </td>
                  <td>{ord.guestName || ord.customer?.name || '—'}</td>
                  <td>{ord.city}</td>
                  <td style={{ fontWeight: 800 }}>
                    {Number(ord.total).toLocaleString('ar-SA')} ريال
                  </td>
                  <td>
                    <span className="stock-badge ok" style={{ fontSize: '11px' }}>
                      {ord.status}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`stock-badge ${ord.paymentStatus === 'Confirmed' ? 'ok' : 'low'}`}
                      style={{ fontSize: '11px' }}
                    >
                      {ord.paymentStatus === 'Confirmed' ? 'مؤكد' : 'معلق'}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                    {ord.agentCode || '—'}
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {new Date(ord.createdAt).toLocaleDateString('ar-SA')}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                  لا توجد طلبات واردة حتى الآن.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
