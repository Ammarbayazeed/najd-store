import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useReferral } from '../../hooks/useReferral';
import { api, getFullImageUrl } from '../../services/api';
import { StoreSettings } from '../../types';
import { BankAccountsBox } from '../common/BankAccountsBox';
import { AgentCodeInput } from '../common/AgentCodeInput';
import toast from 'react-hot-toast';

export const CartSidebar: React.FC = () => {
  const { items, isOpen, closeCart, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();
  const { user } = useAuthStore();
  const { agentCode, agentName, isLocked } = useReferral();
  const navigate = useNavigate();

  const [settings, setSettings] = useState<StoreSettings>({});
  const [name, setName] = useState(user?.name || '');
  const [countryCode, setCountryCode] = useState('+967');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [agentCodeInput, setAgentCodeInput] = useState(agentCode || '');
  const [paymentMethod, setPaymentMethod] = useState('العمقي');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      api.get('/settings').then((res) => {
        if (res.data?.data) setSettings(res.data.data);
      }).catch(() => {});
    }
  }, [isOpen]);

  useEffect(() => {
    if (user?.name && !name) setName(user.name);
  }, [user]);

  useEffect(() => {
    if (agentCode) {
      setAgentCodeInput(agentCode);
    }
  }, [agentCode]);

  const totalPrice = getTotalPrice();

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!name.trim() || !phone.trim() || !city.trim() || !address.trim()) {
      toast.error('يرجى تعبئة الاسم والجوال والمدينة والعنوان');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        customerName: name.trim(),
        customerPhone: `${countryCode} ${phone.trim()}`,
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
            console.error('Failed to upload proof during cart checkout', uploadErr);
            toast.error(uploadErr.response?.data?.message || 'تم تسجيل الطلب لكن تعذر رفع السند، يمكنك رفعه من صفحة تأكيد الطلب');
          }
        }

        clearCart();
        setProofFile(null);
        setNotes('');
        closeCart();
        toast.success('تم تأكيد وإرسال طلبك بنجاح!');
        navigate(`/order-success/${orderId}`, {
          state: { orderNumber, total, proofUploaded, paymentMethod, agentCode: savedAgentCode },
        });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر إرسال الطلب، يرجى المحاولة مرة أخرى');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* خلفية معتمة عند فتح السلة */}
      <div
        className={`cart-overlay ${isOpen ? 'active' : ''}`}
        onClick={closeCart}
      />

      {/* لوحة السلة المنبثقة من الجانب */}
      <aside className={`cart-sidebar ${isOpen ? 'open active' : ''}`}>
        <div className="cart-header">
          <h2>🛒 سلة المشتريات وإتمام الطلب</h2>
          <button className="close-btn" onClick={closeCart} aria-label="إغلاق السلة" type="button">
            ✕
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="empty-cart">
              <span style={{ fontSize: '48px', display: 'block', marginBottom: '8px' }}>🛍️</span>
              <p>سلتك فارغة حتى الآن</p>
              <p style={{ fontSize: '12px', marginTop: '6px', color: 'var(--text-muted)' }}>
                أضف أي عطر من المتجر ثم اضغط على السلة لإتمام الطلب
              </p>
            </div>
          ) : (
            <>
              {/* قائمة المنتجات */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                {items.map(({ product, quantity }) => {
                  const mainImg = product.images?.find((i) => i.isMain)?.imageUrl || product.images?.[0]?.imageUrl;
                  const available = product.inventory?.currentQty ?? 99;

                  return (
                    <div key={product.id} className="cart-item">
                      <div className="cart-item-img">
                        {mainImg ? (
                          <img src={getFullImageUrl(mainImg)} alt={product.name} />
                        ) : (
                          <span style={{ fontSize: '24px' }}>🏺</span>
                        )}
                      </div>

                      <div className="cart-item-info">
                        <div className="cart-item-name">{product.name}</div>
                        <div className="cart-item-price">
                          {Number(product.price).toLocaleString('ar-SA')} ريال
                        </div>

                        <div className="qty-controls" style={{ marginTop: '6px' }}>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                          >
                            -
                          </button>
                          <span className="qty-display">{quantity}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => updateQuantity(product.id, Math.min(available, quantity + 1))}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="item-delete"
                        onClick={() => removeItem(product.id)}
                        title="حذف من السلة"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* نموذج بيانات العميل والدفع مباشرة داخل السلة */}
              <form onSubmit={handleSubmitOrder} style={{ borderTop: '1px solid rgba(139,98,64,0.18)', paddingTop: '14px' }}>
                <div style={{ fontWeight: 800, color: 'var(--gold-dark)', marginBottom: '10px', fontSize: '14px' }}>
                  📝 بيانات العميل والتوصيل
                </div>

                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label style={{ fontSize: '12px' }}>الاسم الكامل *</label>
                  <input
                    type="text"
                    required
                    placeholder="اكتب اسمك الكامل"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label style={{ fontSize: '12px' }}>رقم الجوال *</label>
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
                      required
                      placeholder="7xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label style={{ fontSize: '12px' }}>المدينة *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: صنعاء، عدن، المكلا، الرياض..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label style={{ fontSize: '12px' }}>العنوان التفصيلي *</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="الحي، الشارع، أقرب معلم..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label style={{ fontSize: '12px' }}>المتطلبات والملاحظات (اختياري)</label>
                  <textarea
                    rows={2}
                    placeholder="أي متطلبات خاصة بالطلب أو التغليف أو التوصيل..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <AgentCodeInput
                  value={agentCode ? agentCode : agentCodeInput}
                  onChange={setAgentCodeInput}
                  compact
                  disabled={isLocked}
                  lockedAgentName={agentName}
                />

                {/* طريقة الدفع: العمقي والكريمي وأرقام الحسابات بجنبها */}
                <BankAccountsBox
                  settings={settings}
                  selectedMethod={paymentMethod}
                  onSelectMethod={setPaymentMethod}
                  compact
                />

                {/* إرفاق سند التحويل (صورة أو PDF) */}
                <div className="form-group" style={{ marginTop: '12px', marginBottom: '14px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700 }}>
                    📎 إرفاق سند التحويل (صورة أو PDF)
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                    style={{ fontSize: '12px', padding: '6px' }}
                  />
                  {proofFile && (
                    <div
                      style={{
                        color: 'var(--success)',
                        fontSize: '11px',
                        marginTop: '6px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(39,174,96,0.08)',
                        padding: '6px 10px',
                        borderRadius: '6px',
                      }}
                    >
                      <span>✓ {proofFile.name}</span>
                      <button
                        type="button"
                        onClick={() => setProofFile(null)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--danger)',
                          cursor: 'pointer',
                          fontWeight: 800,
                          fontSize: '12px',
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                <div className="cart-total" style={{ paddingTop: '8px', borderTop: '1px solid rgba(139,98,64,0.12)' }}>
                  <span>الإجمالي المطلوب:</span>
                  <span className="total-amount">
                    {totalPrice.toLocaleString('ar-SA')} ريال
                  </span>
                </div>

                <button
                  type="submit"
                  className="checkout-btn"
                  disabled={submitting}
                  style={{ marginBottom: '10px' }}
                >
                  {submitting ? 'جاري إرسال الطلب...' : 'تأكيد وإرسال الطلب ✓'}
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </>
  );
};
