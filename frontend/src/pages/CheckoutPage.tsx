import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useReferral } from '../hooks/useReferral';
import { api } from '../services/api';
import { StoreSettings } from '../types';
import { BankAccountsBox } from '../components/common/BankAccountsBox';
import { AgentCodeInput } from '../components/common/AgentCodeInput';
import toast from 'react-hot-toast';

export const CheckoutPage: React.FC = () => {
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { agentCode, agentName, isLocked } = useReferral();
  const navigate = useNavigate();

  const [settings, setSettings] = useState<StoreSettings>({});
  const [submitting, setSubmitting] = useState(false);

  // حقول الطلب
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+967');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [agentCodeInput, setAgentCodeInput] = useState(agentCode || '');
  const [paymentMethod, setPaymentMethod] = useState('بن دول (صراف)');

  // ملف سند التحويل
  const [proofFile, setProofFile] = useState<File | null>(null);

  useEffect(() => {
    if (agentCode) {
      setAgentCodeInput(agentCode);
    }
  }, [agentCode]);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/');
    }
    api.get('/settings').then((res) => {
      if (res.data?.data) setSettings(res.data.data);
    });
  }, [items, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !city.trim() || !address.trim()) {
      toast.error('يرجى تعبئة جميع الحقول المطلوبة (*)');
      return;
    }

    try {
      setSubmitting(true);
      const fullPhone = `${countryCode} ${phone.trim()}`;

      const payload = {
        customerName: name.trim(),
        customerPhone: fullPhone,
        customerEmail: user?.email || null,
        city: city.trim(),
        address: address.trim(),
        deliveryNotes: notes.trim() || null,
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
        })),
        agentCode: agentCodeInput.trim() || null,
        paymentMethod,
      };

      const res = await api.post('/orders', payload);
      if (res.data?.success) {
        const orderId = res.data.data.id;
        const orderNumber = res.data.data.orderNumber;
        const total = res.data.data.total;
        const savedAgentCode = res.data.data.agentCode || agentCodeInput.trim() || null;

        // رفع سند الدفع إن تم اختياره
        let proofUploaded = false;
        if (proofFile) {
          try {
            const fd = new FormData();
            fd.append('file', proofFile);
            await api.post(`/orders/${orderId}/payment-proof`, fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            proofUploaded = true;
          } catch (uploadErr: any) {
            console.error('Failed to upload proof during checkout', uploadErr);
            toast.error(uploadErr.response?.data?.message || 'تم تسجيل الطلب لكن تعذر رفع السند، يمكنك رفعه من الصفحة التالية');
          }
        }

        clearCart();
        toast.success('تم تأكيد وإرسال طلبك بنجاح!');
        navigate(`/order-success/${orderId}`, {
          state: { orderNumber, total, proofUploaded, paymentMethod, agentCode: savedAgentCode },
        });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر تأكيد الطلب، يرجى المحاولة لاحقاً');
    } finally {
      setSubmitting(false);
    }
  };

  const total = getTotalPrice();

  return (
    <div className="main-content" style={{ maxWidth: '720px' }}>
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--gold-dark)' }}>
          تأكيد وتجهيز الطلب
        </h1>
        <Link to="/" style={{ color: 'var(--gold)', textDecoration: 'none', fontSize: '14px', fontWeight: 700 }}>
          ← العودة للمتجر
        </Link>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid rgba(139,98,64,0.18)', borderRadius: 'var(--radius)', padding: '24px', boxShadow: 'var(--shadow)' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-section-title">بيانات العميل والتوصيل</div>

          <div className="form-group">
            <label htmlFor="customerName">الاسم الكامل *</label>
            <input
              type="text"
              id="customerName"
              placeholder="أدخل اسمك الكامل"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="customerPhone">رقم الجوال *</label>
            <div className="phone-input-group">
              <select
                className="country-select"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
              >
                <option value="+967">🇾🇪 +967</option>
                <option value="+966">🇸🇦 +966</option>
                <option value="+971">🇦🇪 +971</option>
                <option value="+965">🇰🇼 +965</option>
              </select>
              <input
                type="tel"
                id="customerPhone"
                placeholder="7xxxxxxxx"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="customerCity">المدينة *</label>
            <input
              type="text"
              id="customerCity"
              placeholder="مثال: الرياض، صنعاء، عدن..."
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="customerAddress">العنوان التفصيلي وموقع التوصيل *</label>
            <textarea
              id="customerAddress"
              rows={3}
              placeholder="الحي، الشارع، المعلم المميز..."
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="customerNotes">ملاحظات إضافية (اختياري)</label>
            <textarea
              id="customerNotes"
              rows={2}
              placeholder="أي ملاحظات خاصة بالطلب أو وقت التوصيل..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <AgentCodeInput
            value={agentCode ? agentCode : agentCodeInput}
            onChange={setAgentCodeInput}
            disabled={isLocked}
            lockedAgentName={agentName}
          />

          {/* صندوق بيانات التحويل البنكي ورفع السند */}
          <BankAccountsBox
            settings={settings}
            selectedMethod={paymentMethod}
            onSelectMethod={setPaymentMethod}
          />

          <div className="bank-transfer-box" style={{ marginTop: '12px' }}>
            {/* رفع السند (صورة أو PDF) */}
            <div>
              <label style={{ fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                📎 إرفاق سند التحويل (صورة أو PDF):
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                style={{ width: '100%', padding: '8px', fontSize: '12px' }}
              />
              {proofFile && (
                <div style={{ color: 'var(--success)', fontSize: '12px', marginTop: '4px', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>✓ تم اختيار الملف: {proofFile.name}</span>
                  <button type="button" onClick={() => setProofFile(null)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontWeight: 800 }}>
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="form-section-title">ملخص المنتجات</div>
          <div className="order-summary">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  borderBottom: '1px solid rgba(139,98,64,0.1)',
                  fontSize: '13px',
                }}
              >
                <span>{product.name} × {quantity}</span>
                <strong style={{ color: 'var(--gold-dark)' }}>
                  {(product.price * quantity).toLocaleString('ar-SA')} ريال
                </strong>
              </div>
            ))}
          </div>

          <div className="order-total-row">
            <span>الإجمالي المطلوب تجهيزه:</span>
            <span className="total-highlight">{total.toLocaleString('ar-SA')} ريال</span>
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={submitting}
            style={{ marginTop: '20px' }}
          >
            {submitting ? 'جاري تجهيز وتسجيل الطلب...' : 'إرسال وتجهيز الطلب 🌟'}
          </button>
        </form>
      </div>
    </div>
  );
};
