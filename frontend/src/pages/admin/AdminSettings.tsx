import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import toast from 'react-hot-toast';

export const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    StoreName: 'عطور نجد',
    StorePhone: '737776994',
    StoreEmail: 'sales@atournajd.com',
    BankAccountName: 'عمار بايزيد',
    BinDowalExchangeNumber: '23198859',
    BinDowalExchangeName: 'عمار بايزيد',
    BinDowalBankNumber: '275410',
    BinDowalBankName: 'عمار بايزيد',
    BinDowalPayNumber: '779455834',
    BinDowalPayName: 'عمار بايزيد',
    AlOmqiAccountNumber: '254286366',
    AlOmqiAccountName: 'عمار بايزيد',
    AlKuraimiSaudiNumber: '3067939448',
    AlKuraimiSaudiName: 'عمار بايزيد',
    AlKuraimiYemeniNumber: '3068008866',
    AlKuraimiYemeniName: 'عمار بايزيد',
    LowStockThreshold: '5',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/settings')
      .then((res) => {
        if (res.data?.data) {
          setSettings((prev) => ({ ...prev, ...res.data.data }));
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.put('/settings', settings);
      toast.success('تم حفظ إعدادات المتجر وبيانات الحسابات البنكية بنجاح');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر حفظ الإعدادات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px' }}>
      <div className="tab-header">
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>إعدادات المتجر والحسابات البنكية</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            تحديث أرقام حسابات التحويل البنكي (بن دول، العمقي، الكريمي) ورقم خدمة العملاء
          </p>
        </div>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '24px', boxShadow: 'var(--shadow)' }}>
        <form onSubmit={handleSubmit}>
          {/* اسم صاحب الحسابات العام */}
          <div className="form-group">
            <label>الاسم العام لصاحب الحسابات البنكية *</label>
            <input
              type="text"
              required
              value={settings.BankAccountName}
              onChange={(e) => setSettings({ ...settings, BankAccountName: e.target.value })}
              placeholder="مثال: عمار بايزيد"
            />
          </div>

          {/* حسابات بن دول */}
          <div className="form-section-title" style={{ marginTop: '20px' }}>حسابات بن دول (صراف - بنك - باي)</div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label>رقم حساب صراف بن دول *</label>
              <input
                type="text"
                required
                dir="ltr"
                value={settings.BinDowalExchangeNumber}
                onChange={(e) => setSettings({ ...settings, BinDowalExchangeNumber: e.target.value })}
                style={{ fontFamily: 'monospace', fontWeight: 800 }}
              />
            </div>

            <div className="form-group">
              <label>رقم حساب بنك بن دول *</label>
              <input
                type="text"
                required
                dir="ltr"
                value={settings.BinDowalBankNumber}
                onChange={(e) => setSettings({ ...settings, BinDowalBankNumber: e.target.value })}
                style={{ fontFamily: 'monospace', fontWeight: 800 }}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>رقم بن دول باي (Pay) *</label>
              <input
                type="text"
                required
                dir="ltr"
                value={settings.BinDowalPayNumber}
                onChange={(e) => setSettings({ ...settings, BinDowalPayNumber: e.target.value })}
                style={{ fontFamily: 'monospace', fontWeight: 800 }}
              />
            </div>
          </div>

          {/* حساب العمقي */}
          <div className="form-section-title" style={{ marginTop: '20px' }}>حساب شركة العمقي للصرافة</div>
          <div className="form-group">
            <label>رقم حساب العمقي *</label>
            <input
              type="text"
              required
              dir="ltr"
              value={settings.AlOmqiAccountNumber}
              onChange={(e) => setSettings({ ...settings, AlOmqiAccountNumber: e.target.value })}
              style={{ fontFamily: 'monospace', fontWeight: 800 }}
            />
          </div>

          {/* حسابات الكريمي */}
          <div className="form-section-title" style={{ marginTop: '20px' }}>حسابات بنك الكريمي (السعودي واليمني)</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label>رقم حساب الكريمي (سعودي) *</label>
              <input
                type="text"
                required
                dir="ltr"
                value={settings.AlKuraimiSaudiNumber}
                onChange={(e) => setSettings({ ...settings, AlKuraimiSaudiNumber: e.target.value })}
                style={{ fontFamily: 'monospace', fontWeight: 800 }}
              />
            </div>

            <div className="form-group">
              <label>رقم حساب الكريمي (يمني) *</label>
              <input
                type="text"
                required
                dir="ltr"
                value={settings.AlKuraimiYemeniNumber}
                onChange={(e) => setSettings({ ...settings, AlKuraimiYemeniNumber: e.target.value })}
                style={{ fontFamily: 'monospace', fontWeight: 800 }}
              />
            </div>
          </div>

          {/* معلومات عامة */}
          <div className="form-section-title" style={{ marginTop: '24px' }}>بيانات التواصل والمخزون</div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label>رقم هاتف خدمة العملاء / واتساب</label>
              <input
                type="tel"
                dir="ltr"
                value={settings.StorePhone}
                onChange={(e) => setSettings({ ...settings, StorePhone: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>البريد الإلكتروني للمتجر</label>
              <input
                type="email"
                dir="ltr"
                value={settings.StoreEmail}
                onChange={(e) => setSettings({ ...settings, StoreEmail: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>حد تنبيه انخفاض المخزون (بالقطع)</label>
            <input
              type="number"
              min="1"
              value={settings.LowStockThreshold}
              onChange={(e) => setSettings({ ...settings, LowStockThreshold: e.target.value })}
            />
          </div>

          <button type="submit" className="submit-btn" disabled={loading} style={{ marginTop: '20px' }}>
            {loading ? 'جاري الحفظ...' : 'حفظ التعديلات ✓'}
          </button>
        </form>
      </div>
    </div>
  );
};
