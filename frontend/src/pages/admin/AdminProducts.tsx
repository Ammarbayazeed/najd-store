import React, { useEffect, useState } from 'react';
import { api, getFullImageUrl } from '../../services/api';
import { Product, Category } from '../../types';
import toast from 'react-hot-toast';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // نافذة الإضافة أو التعديل
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // حقول النموذج
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [categoryId, setCategoryId] = useState<number>(0);
  const [stock, setStock] = useState<number>(20);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // نافذة رفع الصور
  const [uploadModalProduct, setUploadModalProduct] = useState<Product | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        api.get('/products?pageSize=100&activeOnly=false'),
        api.get('/categories'),
      ]);
      if (prodRes.data?.data) setProducts(prodRes.data.data);
      if (catRes.data?.data) {
        setCategories(catRes.data.data);
        if (catRes.data.data.length > 0 && !categoryId) {
          setCategoryId(catRes.data.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice(0);
    setStock(20);
    setImageUrl('/logo-gold.png');
    setCategoryId(categories[0]?.id || 0);
    setIsActive(true);
    setIsFeatured(false);
    setShowModal(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setDescription(p.description || '');
    setPrice(p.price);
    setStock(p.inventory?.currentQty ?? 0);
    setImageUrl(p.images?.find((i) => i.isMain)?.imageUrl || p.images?.[0]?.imageUrl || '');
    setCategoryId(p.categoryId);
    setIsActive(p.isActive);
    setIsFeatured(p.isFeatured);
    setShowModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPrice = Number(price);
    const cleanStock = Number(stock);
    const cleanCat = Number(categoryId);

    if (!cleanName) {
      toast.error('يرجى إدخال اسم العطر');
      return;
    }
    if (isNaN(cleanPrice) || cleanPrice <= 0) {
      toast.error('يرجى إدخال سعر صحيح أكبر من الصفر');
      return;
    }
    if (!cleanCat || cleanCat <= 0) {
      toast.error('يرجى اختيار قسم العطر');
      return;
    }

    try {
      const payload = {
        name: cleanName,
        description: description.trim() || undefined,
        price: cleanPrice,
        categoryId: cleanCat,
        isActive,
        isFeatured,
        sortOrder: 0,
        stock: isNaN(cleanStock) ? 10 : cleanStock,
        imageUrl: imageUrl.trim() || '/logo-gold.png',
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
        toast.success('تم تحديث العطر بنجاح 🎉');
      } else {
        await api.post('/products', payload);
        toast.success('تمت إضافة العطر بنجاح 🎉');
      }

      setShowModal(false);
      fetchData();
    } catch (err: any) {
      console.error('Save product error:', err);
      const msg = err.response?.data?.message || err.message || 'حدث خطأ أثناء حفظ المنتج';
      toast.error(msg);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('هل أنت متأكد من حذف أو تعطيل هذا المنتج؟')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('تم الحذف بنجاح');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر حذف المنتج');
    }
  };

  const handleUploadImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !uploadModalProduct) return;

    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('file', selectedFile);

      await api.post(`/products/${uploadModalProduct.id}/images?isMain=true`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('تم رفع صورة العطر بنجاح!');
      setSelectedFile(null);
      setUploadModalProduct(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تعذر رفع الصورة');
    } finally {
      setUploading(false);
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>إدارة المنتجات والعطور</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
            إضافة العطور وتعديل الأسعار والمخزون ورفع الصور
          </p>
        </div>

        <button onClick={openAddModal} className="btn btn-primary" type="button">
          + إضافة عطر جديد
        </button>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="بحث باسم العطر..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
          style={{ width: '280px', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)' }}
        />
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>الصورة</th>
              <th>اسم العطر</th>
              <th>القسم</th>
              <th>السعر</th>
              <th>المخزون الحالي</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const mainImg = p.images?.find((i) => i.isMain)?.imageUrl || p.images?.[0]?.imageUrl;
              return (
                <tr key={p.id}>
                  <td>
                    <div style={{ width: '48px', height: '48px', borderRadius: '8px', overflow: 'hidden', background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {mainImg ? (
                        <img src={getFullImageUrl(mainImg)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span>🏺</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <strong style={{ color: 'var(--text)' }}>{p.name}</strong>
                    {p.isFeatured && (
                      <span className="stock-badge ok" style={{ fontSize: '10px', marginRight: '6px' }}>
                        مميز
                      </span>
                    )}
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{p.category?.name || '—'}</td>
                  <td style={{ fontWeight: 800, color: 'var(--gold-dark)' }}>
                    {Number(p.price).toLocaleString('ar-SA')} ريال
                  </td>
                  <td>
                    <span style={{ fontWeight: 800, color: (p.inventory?.currentQty ?? 0) <= 5 ? 'var(--danger)' : 'var(--success)' }}>
                      {p.inventory?.currentQty ?? 0} قطعة
                    </span>
                  </td>
                  <td>
                    <span className={`stock-badge ${p.isActive ? 'ok' : 'low'}`} style={{ fontSize: '11px' }}>
                      {p.isActive ? 'نشط' : 'معطل'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => setUploadModalProduct(p)}
                        className="btn btn-sm btn-secondary"
                        title="رفع صورة"
                        type="button"
                      >
                        📷 صورة
                      </button>
                      <button
                        onClick={() => openEditModal(p)}
                        className="btn btn-sm"
                        title="تعديل"
                        type="button"
                      >
                        ✏️ تعديل
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="btn btn-sm btn-danger"
                        title="حذف"
                        type="button"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* نافذة إضافة / تعديل عطر */}
      {showModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>{editingProduct ? 'تعديل بيانات العطر' : 'إضافة عطر جديد'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveProduct}>
                <div className="form-group">
                  <label>اسم العطر *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>القسم *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(Number(e.target.value))}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)' }}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>السعر (ريال) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price || ''}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                  />
                </div>

                <div className="form-group">
                  <label>الكمية المتوفرة بالمخزون (قطعة) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(parseInt(e.target.value) || 0)}
                  />
                </div>

                <div className="form-group">
                  <label>مسار أو رابط الصورة</label>
                  <input
                    type="text"
                    placeholder="/logo-gold.png أو رابط صورة"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>الوصف والتركيبة</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: '20px', margin: '14px 0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 700 }}>
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                    />
                    <span>نشط ويظهر بالمتجر</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 700 }}>
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                    />
                    <span>مميز بالرئيسية</span>
                  </label>
                </div>

                <button type="submit" className="submit-btn">
                  حفظ البيانات
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* نافذة رفع صورة */}
      {uploadModalProduct && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>رفع صورة: {uploadModalProduct.name}</h2>
              <button className="close-btn" onClick={() => setUploadModalProduct(null)}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleUploadImage}>
                <div className="form-group">
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                </div>
                <button type="submit" className="submit-btn" disabled={uploading}>
                  {uploading ? 'جاري الرفع...' : 'رفع وحفظ الصورة'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
