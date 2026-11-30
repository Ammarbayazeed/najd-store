import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { Product, Category } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { api } from '../services/api';

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // الفلاتر
  const search = searchParams.get('search') || '';
  const categoryId = searchParams.get('category') || '';
  const sortBy = searchParams.get('sortBy') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);

  // جلب الأقسام
  useEffect(() => {
    api.get('/categories?activeOnly=true')
      .then((res) => {
        if (res.data?.data) setCategories(res.data.data);
      })
      .catch((err) => console.error(err));
  }, []);

  // جلب المنتجات وفق الفلاتر
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.set('page', page.toString());
        params.set('pageSize', '12');
        if (search) params.set('search', search);
        if (categoryId) params.set('categoryId', categoryId);
        if (sortBy) params.set('sortBy', sortBy);

        const res = await api.get(`/products?${params.toString()}`);
        if (res.data?.data) {
          setProducts(res.data.data);
          setTotalPages(res.data.pagination?.totalPages || 1);
          setTotalCount(res.data.pagination?.total || 0);
        }
      } catch (err) {
        console.error('Error fetching products', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, categoryId, sortBy, page]);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.set('page', '1'); // إعادة للبدء
    setSearchParams(next);
  };

  return (
    <div className="container-custom py-8 flex flex-col gap-8">
      {/* عنوان الصفحة */}
      <div className="border-b border-[#D6C6BA] pb-5">
        <h1 className="font-arabic-heading text-3xl font-bold text-[#8A5D3C] mb-1">
          تشكيلة عطور نجد
        </h1>
        <p className="text-xs sm:text-sm text-[#786558]">
          استكشف أرقى نفحات العود والبخور والمخلطات الشرقية ({totalCount} منتج)
        </p>
      </div>

      {/* شريط الفلاتر والبحث */}
      <div className="card-najd p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* حقل البحث */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="ابحث باسم العطر أو المكونات..."
            value={search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="input-najd pl-10 pr-4 text-sm"
          />
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#786558]" />
        </div>

        {/* فلاتر الأقسام والترتيب */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* فلتر الأقسام */}
          <div className="flex items-center gap-1.5 text-sm w-full sm:w-auto">
            <Filter size={16} className="text-[#8A5D3C]" />
            <select
              value={categoryId}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="input-najd py-2 text-sm bg-white"
            >
              <option value="">جميع الأقسام</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* فلتر الترتيب */}
          <div className="flex items-center gap-1.5 text-sm w-full sm:w-auto">
            <ArrowUpDown size={16} className="text-[#8A5D3C]" />
            <select
              value={sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value)}
              className="input-najd py-2 text-sm bg-white"
            >
              <option value="">الترتيب الافتراضي</option>
              <option value="newest">الأحدث وصولاً</option>
              <option value="price_asc">السعر: من الأقل للأعلى</option>
              <option value="price_desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>
      </div>

      {/* شبكة المنتجات */}
      {loading ? (
        <div className="text-center py-20 text-[#786558]">
          <span className="text-3xl block mb-2 animate-bounce">🏺</span>
          جاري البحث في مستودع العطور...
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="card-najd p-16 text-center text-[#786558] max-w-lg mx-auto">
          <p className="text-lg font-bold text-[#3D2E24] mb-2">لم يتم العثور على عطور مطابقة</p>
          <p className="text-xs mb-6">جرّب تعديل كلمات البحث أو اختيار قسم مختلف.</p>
          <button
            onClick={() => setSearchParams(new URLSearchParams())}
            className="btn-outline text-xs"
          >
            إعادة تعيين الفلاتر
          </button>
        </div>
      )}

      {/* الترقيم Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-6">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.set('page', p.toString());
                setSearchParams(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`w-10 h-10 rounded-xl font-bold text-sm border cursor-pointer transition-all ${
                page === p
                  ? 'bg-[#8A5D3C] text-white border-[#8A5D3C]'
                  : 'bg-white text-[#3D2E24] border-[#D6C6BA] hover:bg-[#F0EBE7]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
