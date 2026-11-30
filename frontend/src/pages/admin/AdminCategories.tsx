import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Category } from '../../types';
import toast from 'react-hot-toast';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/categories');
      if (res.data?.data) setCategories(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAdd = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setShowModal(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory.id}`, {
          name,
          description,
          isActive: true,
          sortOrder: editingCategory.sortOrder,
        });
        toast.success('تم تحديث القسم');
      } else {
        await api.post('/categories', { name, description });
        toast.success('تمت إضافة القسم');
      }
      setShowModal(false);
      fetchCategories();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر حفظ القسم');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا القسم؟')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('تم حذف القسم بنجاح');
      fetchCategories();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'لا يمكن حذف قسم يحتوي على منتجات');
    }
  };

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>أقسام وتصنيفات العطور</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            تنظيم العطور في مجموعات: دهن العود، عطور شرقية، بخور ومعمول
          </p>
        </div>

        <button onClick={openAdd} className="btn btn-primary" type="button">
          + إضافة قسم جديد
        </button>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>اسم القسم</th>
              <th>الوصف</th>
              <th>الحالة</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c, idx) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 700 }}>{idx + 1}</td>
                <td style={{ fontWeight: 800, color: 'var(--gold-dark)' }}>{c.name}</td>
                <td style={{ color: 'var(--text-muted)' }}>{c.description || '—'}</td>
                <td>
                  <span className="stock-badge ok" style={{ fontSize: '11px' }}>نشط</span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => openEdit(c)} className="btn btn-sm" type="button">
                      ✏️ تعديل
                    </button>
                    <button onClick={() => handleDelete(c.id)} className="btn btn-sm btn-danger" type="button">
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h2>{editingCategory ? 'تعديل القسم' : 'إضافة قسم جديد'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label>اسم القسم *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>الوصف</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <button type="submit" className="submit-btn" style={{ marginTop: '14px' }}>
                  حفظ القسم
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
