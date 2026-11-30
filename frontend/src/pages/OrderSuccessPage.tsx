import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { api } from '../services/api';
import { StoreSettings } from '../types';
import { BankAccountsBox } from '../components/common/BankAccountsBox';
import toast from 'react-hot-toast';

export const OrderSuccessPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [settings, setSettings] = useState<StoreSettings>({});
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(location.state?.proofUploaded || false);

  useEffect(() => {
    api.get('/settings').then((res) => {
      if (res.data?.data) setSettings(res.data.data);
    });
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofFile || !id) {
      toast.error('يرجى اختيار ملف سند التحويل أولاً');
      return;
    }

    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('file', proofFile);

      const res = await api.post(`/orders/${id}/payment-proof`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success) {
        toast.success('تم رفع سند التحويل بنجاح! شكراً لك.');
        setUploaded(true);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر رفع الملف، تأكد أن الحجم أقل من 5 ميجابايت');
    } finally {
      setUploading(false);
    }
  };

  const orderNumber = location.state?.orderNumber || `NAJ-${id}`;
  const total = location.state?.total || 0;
  const paymentMethod = location.state?.paymentMethod;
  const agentCode = location.state?.agentCode;

  return (
    <div className="main-content" style={{ maxWidth: '640px', textAlign: 'center' }}>
      <div
        style={{
          background: '#ffffff',
          border: '1px solid rgba(139,98,64,0.2)',
          borderRadius: 'var(--radius)',
          padding: '36px 24px',
          boxShadow: 'var(--shadow)',
        }}
      >
        <span style={{ fontSize: '54px', display: 'block', marginBottom: '12px' }}>
          ✨
        </span>
        <h1 style={{ fontSize: '26px', fontWeight: 900, color: 'var(--gold-dark)', marginBottom: '8px' }}>
          تم استلام طلبكم بنجاح!
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '18px' }}>
          رقم الطلب الخاص بكم:
        </p>
        <div
          style={{
            display: 'inline-block',
            padding: '8px 20px',
            background: 'var(--bg3)',
            borderRadius: '8px',
            fontWeight: 800,
            fontSize: '18px',
            fontFamily: 'monospace',
            color: 'var(--gold-dark)',
            letterSpacing: '1px',
            marginBottom: '20px',
          }}
        >
          {orderNumber}
        </div>

        <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', marginBottom: '12px' }}>
          المبلغ المطلوب تحويله: <span style={{ color: 'var(--gold-dark)', fontSize: '20px' }}>{Number(total).toLocaleString('ar-SA')} ريال</span>
        </div>

        {(paymentMethod || agentCode) && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '20px', fontSize: '13px' }}>
            {paymentMethod && (
              <span style={{ background: 'var(--bg3)', padding: '6px 12px', borderRadius: '8px', fontWeight: 700, color: 'var(--gold-dark)' }}>
                💳 طريقة التحويل: {paymentMethod}
              </span>
            )}
            {agentCode && (
              <span style={{ background: 'rgba(39,174,96,0.1)', padding: '6px 12px', borderRadius: '8px', fontWeight: 700, color: 'var(--success)' }}>
                👤 يوزر المندوب: {agentCode}
              </span>
            )}
          </div>
        )}

        {/* صندوق بيانات الحسابات (العمقي والكريمي) */}
        <div style={{ textAlign: 'right' }}>
          <BankAccountsBox settings={settings} selectedMethod={paymentMethod || 'العمقي'} />
        </div>

        {/* نموذج رفع سند التحويل */}
        <div style={{ marginTop: '24px', textAlign: 'right' }}>
          <div style={{ fontWeight: 800, color: 'var(--gold-dark)', fontSize: '14px', marginBottom: '6px' }}>
            📄 إرفاق سند التحويل:
          </div>

          {uploaded ? (
            <div
              style={{
                background: 'rgba(39,174,96,0.1)',
                border: '1px solid rgba(39,174,96,0.3)',
                borderRadius: 'var(--radius)',
                padding: '16px',
                color: 'var(--success)',
                fontWeight: 700,
                textAlign: 'center',
                fontSize: '14px',
              }}
            >
              ✓ تم استلام سند التحويل بنجاح! جاري مراجعة السند وتجهيز طلبكم للشحن.
            </div>
          ) : (
            <form onSubmit={handleUpload}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                يمكنك رفع صورة إشعار أو ملف PDF لسند التحويل الآن:
              </p>
              <input
                type="file"
                accept="image/*,.pdf"
                required
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                style={{ width: '100%', padding: '10px', fontSize: '13px', background: 'var(--bg3)', borderRadius: '8px' }}
              />
              <button
                type="submit"
                className="submit-btn"
                disabled={uploading || !proofFile}
                style={{ marginTop: '12px', padding: '10px' }}
              >
                {uploading ? 'جاري رفع السند...' : 'إرسال السند لتأكيد التجهيز'}
              </button>
            </form>
          )}
        </div>

        <div style={{ marginTop: '30px' }}>
          <Link to="/" style={{ color: 'var(--gold)', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
            ← العودة للصفحة الرئيسية وتصفح المزيد
          </Link>
        </div>
      </div>
    </div>
  );
};
