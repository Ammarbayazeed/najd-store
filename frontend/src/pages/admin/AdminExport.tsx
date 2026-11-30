import React, { useState } from 'react';
import { api } from '../../services/api';
import toast from 'react-hot-toast';

export const AdminExport: React.FC = () => {
  const [downloading, setDownloading] = useState<string | null>(null);

  const exportItems = [
    {
      title: 'تقرير الطلبات والمبيعات (Excel)',
      description: 'تفاصيل كل طلب، اسم العميل، الهاتف، العنوان، الإجمالي، حالة الدفع وسند التحويل، والمندوب.',
      endpoint: '/export/orders',
      filename: 'orders-report.xlsx',
      icon: '📦',
    },
    {
      title: 'تقرير المنتجات والمخزون (Excel)',
      description: 'قائمة بجميع العطور، الأسعار، الأقسام، والأرصدة المتوفرة حالياً في المستودع.',
      endpoint: '/export/products',
      filename: 'products-report.xlsx',
      icon: '🧴',
    },
    {
      title: 'سجل العملاء والمشتريات (Excel)',
      description: 'بيانات العملاء، عدد الطلبات السابقة، وإجمالي مبالغ الشراء لكل عميل.',
      endpoint: '/export/customers',
      filename: 'customers-report.xlsx',
      icon: '👥',
    },
    {
      title: 'تقرير أداء المندوبين (Excel)',
      description: 'سجل المندوبين، رموز الإحالة، عدد الطلبات المحالة وقيمة المبيعات المحققة.',
      endpoint: '/export/agents',
      filename: 'agents-report.xlsx',
      icon: '📊',
    },
  ];

  const handleDownload = async (endpoint: string, filename: string) => {
    try {
      setDownloading(endpoint);
      const res = await api.get(endpoint, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('تم تحميل التقرير بنجاح');
    } catch (err: any) {
      toast.error('تعذر تحميل ملف Excel، تأكد من تسجيل الدخول كمدير');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>تصدير التقارير (Excel)</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            تحميل شيتات إكسل منسقة وجاهزة باللغة العربية بضغطة زر واحدة
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        {exportItems.map((item, idx) => (
          <div
            key={idx}
            style={{
              background: '#ffffff',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div>
              <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>{item.icon}</span>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--gold-dark)', marginBottom: '6px' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '20px' }}>
                {item.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleDownload(item.endpoint, item.filename)}
              disabled={downloading === item.endpoint}
              className="btn btn-primary"
              style={{ textAlign: 'center', display: 'block', width: '100%', padding: '10px' }}
            >
              {downloading === item.endpoint ? 'جاري التحميل...' : '📥 تحميل ملف Excel'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
