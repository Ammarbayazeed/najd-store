import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Agent } from '../../types';
import toast from 'react-hot-toast';

export const AdminAgents: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/agents');
      if (res.data?.data) setAgents(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const res = await api.post('/agents', { name, phone, email, notes });
      if (res.data?.success) {
        toast.success(`تم إنشاء المندوب برمز إحالة: ${res.data.data.code}`);
        setShowModal(false);
        setName('');
        setPhone('');
        setEmail('');
        setNotes('');
        fetchAgents();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر إنشاء المندوب');
    }
  };

  const copyReferralLink = (code: string) => {
    const origin = window.location.origin;
    const link = `${origin}/?ref=${code}`;
    navigator.clipboard.writeText(link);
    toast.success(`تم نسخ رابط الإحالة: ${link}`);
  };

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>المندوبون وروابط الإحالة</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            توليد روابط تسويقية وتتبع مبيعات كل مندوب آلياً وفق سياسة الجلسة
          </p>
        </div>

        <button onClick={() => setShowModal(true)} className="btn btn-primary" type="button">
          + إضافة مندوب جديد
        </button>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>رمز المندوب</th>
              <th>اسم المندوب</th>
              <th>الجوال والبريد</th>
              <th>رابط الإحالة</th>
              <th>الحالة</th>
              <th>نسخ الرابط</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((ag) => (
              <tr key={ag.id}>
                <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--gold-dark)', fontSize: '15px' }}>
                  {ag.code}
                </td>
                <td><strong>{ag.name}</strong></td>
                <td>
                  <span dir="ltr" style={{ display: 'block', fontSize: '12px' }}>{ag.phone || '—'}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{ag.email || '—'}</span>
                </td>
                <td style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--text-muted)' }} dir="ltr">
                  /?ref={ag.code}
                </td>
                <td>
                  <span className={`stock-badge ${ag.isActive ? 'ok' : 'low'}`} style={{ fontSize: '11px' }}>
                    {ag.isActive ? 'نشط' : 'معطل'}
                  </span>
                </td>
                <td>
                  <button onClick={() => copyReferralLink(ag.code)} className="btn btn-sm btn-secondary" type="button">
                    📋 نسخ الرابط
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h2>إضافة مندوب مبيعات</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleCreateAgent}>
                <div className="form-group">
                  <label>اسم المندوب *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>رقم الجوال</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>البريد الإلكتروني</label>
                  <input
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>ملاحظات</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
                <button type="submit" className="submit-btn" style={{ marginTop: '14px' }}>
                  توليد كود ورابط المندوب
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
