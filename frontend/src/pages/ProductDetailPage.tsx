import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, ChevronRight, ShieldCheck, Sparkles, Check, AlertCircle } from 'lucide-react';
import { Product } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { api, getFullImageUrl } from '../services/api';
import { useCartStore } from '../store/useCartStore';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    if (!id) return;
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/products/${id}`);
        if (res.data?.data) {
          const p: Product = res.data.data;
          setProduct(p);

          const mainImg = p.images?.find((i) => i.isMain)?.imageUrl || p.images?.[0]?.imageUrl || '';
          setSelectedImage(mainImg);

          // جلب منتجات مشابهة
          if (p.categoryId) {
            api.get(`/products/${p.id}/similar?categoryId=${p.categoryId}`)
              .then((simRes) => {
                if (simRes.data?.data) setSimilarProducts(simRes.data.data);
              })
              .catch(() => {});
          }
        }
      } catch (err) {
        console.error('Error fetching product', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) {
    return (
      <div className="container-custom py-24 text-center text-[#786558]">
        جاري جلب تفاصيل القارورة الملكية...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-custom py-24 text-center">
        <h2 className="text-xl font-bold text-[#8A5D3C] mb-4">المنتج غير موجود</h2>
        <Link to="/products" className="btn-primary">
          العودة لتشكيلة العطور
        </Link>
      </div>
    );
  }

  const availableStock = product.inventory?.currentQty ?? 0;
  const isAvailable = availableStock > 0;

  return (
    <div className="container-custom py-8 flex flex-col gap-12">
      {/* مسار التصفح Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-[#786558]">
        <Link to="/" className="hover:text-[#8A5D3C]">الرئيسية</Link>
        <ChevronRight size={14} />
        <Link to="/products" className="hover:text-[#8A5D3C]">تشكيلة العطور</Link>
        {product.category && (
          <>
            <ChevronRight size={14} />
            <Link to={`/products?category=${product.category.id}`} className="hover:text-[#8A5D3C]">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight size={14} />
        <span className="text-[#3D2E24] font-bold">{product.name}</span>
      </nav>

      {/* تفاصيل المنتج الرئيسية */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        {/* معرض الصور */}
        <div className="flex flex-col gap-4">
          <div className="relative w-full pt-[100%] bg-white border border-[#D6C6BA] rounded-2xl overflow-hidden shadow-sm">
            {selectedImage ? (
              <img
                src={getFullImageUrl(selectedImage)}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop';
                }}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-5xl">
                🏺
              </div>
            )}
          </div>

          {/* مصغرات الصور الإضافية */}
          {product.images && product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {product.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(img.imageUrl)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 cursor-pointer transition-all flex-shrink-0 bg-white ${
                    selectedImage === img.imageUrl ? 'border-[#8A5D3C]' : 'border-[#D6C6BA]'
                  }`}
                >
                  <img
                    src={getFullImageUrl(img.imageUrl)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* معلومات الشراء */}
        <div className="flex flex-col gap-6 text-right">
          <div>
            {product.category && (
              <span className="badge-gold mb-2 inline-block">
                {product.category.name}
              </span>
            )}
            <h1 className="font-arabic-heading text-3xl sm:text-4xl font-bold text-[#8A5D3C] mb-3">
              {product.name}
            </h1>

            {/* السعر وحالة التوفر */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#8A5D3C]">
                  {Number(product.price).toLocaleString('ar-SA')}
                </span>
                <span className="text-base font-bold text-[#956C4E]">ر.س</span>
              </div>

              {isAvailable ? (
                <span className="badge-instock flex items-center gap-1">
                  <Check size={14} />
                  متوفر في المخزون ({availableStock} قطعة)
                </span>
              ) : (
                <span className="badge-outstock flex items-center gap-1">
                  <AlertCircle size={14} />
                  نفد المخزون مؤقتاً
                </span>
              )}
            </div>
          </div>

          {/* الوصف */}
          <div className="border-t border-b border-[#D6C6BA] py-5">
            <h3 className="font-bold text-sm text-[#3D2E24] mb-2 flex items-center gap-1.5">
              <Sparkles size={16} className="text-[#8A5D3C]" />
              عن العطر والتركيبة
            </h3>
            <p className="text-sm text-[#786558] leading-relaxed whitespace-pre-line">
              {product.description || 'تركيبة عطرية شرقية فاخرة من خلاصات دهن العود الطبيعي المعتق، صممت خصيصاً لأصحاب الذوق الرفيع وحضور لا يُنسى.'}
            </p>
          </div>

          {/* اختيار الكمية والإضافة للسلة */}
          {isAvailable ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="flex items-center border border-[#D6C6BA] rounded-xl bg-white p-1 self-start">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center font-bold text-lg text-[#8A5D3C] hover:bg-[#F0EBE7] rounded-lg border-0 bg-transparent cursor-pointer"
                >
                  -
                </button>
                <span className="w-12 text-center font-bold text-base text-[#3D2E24]">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                  className="w-10 h-10 flex items-center justify-center font-bold text-lg text-[#8A5D3C] hover:bg-[#F0EBE7] rounded-lg border-0 bg-transparent cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => addItem(product, quantity)}
                className="btn-primary flex-grow text-base py-3.5"
              >
                <ShoppingBag size={20} />
                <span>إضافة إلى سلة المشتريات</span>
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#FDF0ED] border border-[#FADBD8] text-sm text-[#C0392B] font-semibold">
              هذا العطر غير متوفر حالياً. يجري العمل على تعتيق الدفعة القادمة.
            </div>
          )}

          {/* مزايا الضمان */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#786558]">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-white border border-[#D6C6BA]">
              <ShieldCheck size={18} className="text-[#8A5D3C]" />
              <span>أصالة وثبات مضمون للزيوت العطرية</span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-white border border-[#D6C6BA]">
              <Sparkles size={18} className="text-[#8A5D3C]" />
              <span>تغليف إهدائي فاخر يحمي العطر</span>
            </div>
          </div>
        </div>
      </div>

      {/* منتجات مشابهة */}
      {similarProducts.length > 0 && (
        <section className="pt-8 border-t border-[#D6C6BA]">
          <h2 className="font-arabic-heading text-2xl font-bold text-[#8A5D3C] mb-6">
            عطور مشابهة قد تنال إعجابك
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
